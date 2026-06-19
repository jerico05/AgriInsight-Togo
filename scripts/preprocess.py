"""Nettoie les CSV bruts, extrait les géométries et génère indicators.json."""

from __future__ import annotations

import json
import math
import re
import sys
from pathlib import Path

import geopandas as gpd
import numpy as np
import pandas as pd
from shapely import wkt
from shapely.geometry import Point
from sklearn.cluster import KMeans

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
PROC_DIR = ROOT / "data" / "processed"
EXPORT_DIR = ROOT / "data" / "exports"

LAYER_FILES = {
    "grandes_exploitations": "grandes_exploitations.csv",
    "petites_exploitations": "petites_exploitations.csv",
    "plantations": "plantations.csv",
    "zaap_formes": "zaap_formes.csv",
    "zaap_champs": "zaap_champs.csv",
    "cooperatives": "cooperatives.csv",
    "marches": "marches.csv",
    "pepinieres": "pepinieres.csv",
}

REGION_ALIASES = {
    "maritime": "Maritime",
    "plateaux": "Plateaux",
    "centrale": "Centrale",
    "kara": "Kara",
    "savanes": "Savanes",
    "region maritime": "Maritime",
    "region des plateaux": "Plateaux",
    "region de la centrale": "Centrale",
    "region de la kara": "Kara",
    "region des savanes": "Savanes",
}


def normalize_region(value) -> str | None:
    if pd.isna(value):
        return None
    key = str(value).strip().lower()
    if key in REGION_ALIASES:
        return REGION_ALIASES[key]
    for alias, name in REGION_ALIASES.items():
        if alias in key:
            return name
    return str(value).strip().title()


def find_column(df: pd.DataFrame, candidates: list[str]) -> str | None:
    lower_map = {c.lower(): c for c in df.columns}
    for cand in candidates:
        if cand.lower() in lower_map:
            return lower_map[cand.lower()]
    for col in df.columns:
        cl = col.lower()
        for cand in candidates:
            if cand.lower() in cl:
                return col
    return None


def parse_geometry(row: pd.Series, df: pd.DataFrame):
    wkt_col = find_column(df, ["wkt", "geom", "geometry", "the_geom", "shape"])
    lat_col = find_column(df, ["latitude", "lat", "y"])
    lon_col = find_column(df, ["longitude", "lon", "lng", "long", "x"])

    if wkt_col and pd.notna(row.get(wkt_col)):
        try:
            geom = wkt.loads(str(row[wkt_col]))
            if geom and not geom.is_empty:
                return geom
        except Exception:
            pass

    if lat_col and lon_col:
        lat, lon = row.get(lat_col), row.get(lon_col)
        if pd.notna(lat) and pd.notna(lon):
            try:
                return Point(float(lon), float(lat))
            except (ValueError, TypeError):
                pass

    for col in df.columns:
        val = row.get(col)
        if isinstance(val, str) and val.upper().startswith(("POINT", "POLYGON", "MULTIPOLYGON", "LINESTRING")):
            try:
                return wkt.loads(val)
            except Exception:
                continue
    return None


def load_layer(name: str) -> gpd.GeoDataFrame | None:
    path = RAW_DIR / LAYER_FILES[name]
    if not path.exists():
        print(f"  SKIP {name}: file not found")
        return None

    df = pd.read_csv(path, low_memory=False)
    region_col = find_column(df, ["region", "nom_region", "reg_name", "region_nom_bdd", "region_nom"])
    prefecture_col = find_column(df, ["prefecture", "nom_prefecture", "pref_name", "prefecture_nom_bdd", "prefecture_nom"])
    commune_col = find_column(df, ["commune", "nom_commune", "commune_nom_bdd", "commune_nom"])

    if region_col:
        df["region"] = df[region_col].apply(normalize_region)
    else:
        df["region"] = None

    if prefecture_col:
        df["prefecture"] = df[prefecture_col].astype(str).str.strip()
    else:
        df["prefecture"] = None

    if commune_col:
        df["commune"] = df[commune_col].astype(str).str.strip()
    else:
        df["commune"] = None

    geometries = df.apply(lambda r: parse_geometry(r, df), axis=1)
    gdf = gpd.GeoDataFrame(df, geometry=geometries, crs="EPSG:4326")
    gdf = gdf[gdf.geometry.notna()].copy()
    gdf = gdf[~gdf.geometry.is_empty].copy()

    invalid = ~gdf.geometry.is_valid
    if invalid.any():
        gdf.loc[invalid, "geometry"] = gdf.loc[invalid, "geometry"].buffer(0)

    gdf = gdf.drop_duplicates()
    print(f"  {name}: {len(gdf)} features with geometry")
    return gdf


def haversine_km(lat1, lon1, lat2, lon2) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def centroid_coords(geom) -> tuple[float, float] | None:
    if geom is None or geom.is_empty:
        return None
    c = geom.centroid
    return c.y, c.x


def compute_accessibility(
    exploitations: gpd.GeoDataFrame,
    marches: gpd.GeoDataFrame,
    cooperatives: gpd.GeoDataFrame,
    pepinieres: gpd.GeoDataFrame,
    sample_size: int = 500,
) -> dict:
    if exploitations is None or len(exploitations) == 0:
        return {"avg_distance_marche_km": 0, "avg_distance_coop_km": 0, "avg_distance_pepiniere_km": 0, "pct_within_5km_marche": 0}

    sample = exploitations.sample(min(sample_size, len(exploitations)), random_state=42)

    def service_points(gdf):
        if gdf is None or len(gdf) == 0:
            return []
        return [centroid_coords(g) for g in gdf.geometry if centroid_coords(g)]

    m_pts = service_points(marches)
    c_pts = service_points(cooperatives)
    p_pts = service_points(pepinieres)

    def nearest_km(lat, lon, pts):
        if not pts:
            return None
        return min(haversine_km(lat, lon, plat, plon) for plat, plon in pts)

    dist_m, dist_c, dist_p = [], [], []
    for _, row in sample.iterrows():
        coords = centroid_coords(row.geometry)
        if not coords:
            continue
        lat, lon = coords
        dm = nearest_km(lat, lon, m_pts)
        dc = nearest_km(lat, lon, c_pts)
        dp = nearest_km(lat, lon, p_pts)
        if dm is not None:
            dist_m.append(dm)
        if dc is not None:
            dist_c.append(dc)
        if dp is not None:
            dist_p.append(dp)

    return {
        "avg_distance_marche_km": round(float(np.mean(dist_m)), 2) if dist_m else 0,
        "avg_distance_coop_km": round(float(np.mean(dist_c)), 2) if dist_c else 0,
        "avg_distance_pepiniere_km": round(float(np.mean(dist_p)), 2) if dist_p else 0,
        "pct_within_5km_marche": round(100 * sum(1 for d in dist_m if d <= 5) / len(dist_m), 1) if dist_m else 0,
        "sample_size": len(sample),
    }


def region_counts(gdf: gpd.GeoDataFrame | None) -> dict[str, int]:
    if gdf is None or len(gdf) == 0:
        return {}
    counts = gdf["region"].dropna().value_counts()
    return {str(k): int(v) for k, v in counts.items()}


def zaap_stats(zaap: gpd.GeoDataFrame | None) -> dict:
    if zaap is None or len(zaap) == 0:
        return {"total": 0, "area_ha": 0, "by_region": {}}
    zaap = zaap.to_crs(epsg=32631)
    areas = zaap.geometry.area / 10000
    return {
        "total": len(zaap),
        "area_ha": round(float(areas.sum()), 1),
        "by_region": region_counts(zaap),
        "national_target": 400,
        "target_label": "Feuille de route 2025",
    }


def kmeans_poles(regions_data: dict) -> list[dict]:
    rows = []
    for region, stats in regions_data.items():
        rows.append([
            stats.get("exploitations", 0),
            stats.get("cooperatives", 0),
            stats.get("marches", 0),
        ])
    if len(rows) < 3:
        return []
    X = np.array(rows)
    k = min(3, len(rows))
    labels = KMeans(n_clusters=k, random_state=42, n_init=10).fit_predict(X)
    poles = []
    region_names = list(regions_data.keys())
    for i, region in enumerate(region_names):
        poles.append({"region": region, "cluster": int(labels[i]), "stats": regions_data[region]})
    return poles


def build_indicators(layers: dict[str, gpd.GeoDataFrame]) -> dict:
    grandes = layers.get("grandes_exploitations")
    petites = layers.get("petites_exploitations")
    plantations = layers.get("plantations")
    zaap = layers.get("zaap_formes")
    cooperatives = layers.get("cooperatives")
    marches = layers.get("marches")
    pepinieres = layers.get("pepinieres")

    total_grandes = len(grandes) if grandes is not None else 0
    total_petites = len(petites) if petites is not None else 0
    total_plantations = len(plantations) if plantations is not None else 0
    total_exploitations = total_grandes + total_petites + total_plantations

    regions = ["Maritime", "Plateaux", "Centrale", "Kara", "Savanes"]
    density_by_region = {}
    for r in regions:
        g = region_counts(grandes).get(r, 0)
        p = region_counts(petites).get(r, 0) if petites is not None else 0
        pl = region_counts(plantations).get(r, 0) if plantations is not None else 0
        density_by_region[r] = {"grandes": g, "petites": p, "plantations": pl, "total": g + p + pl}

    coop_by_region = region_counts(cooperatives)
    marches_by_region = region_counts(marches)
    pepinieres_by_region = region_counts(pepinieres)

    regions_ml = {}
    for r in regions:
        regions_ml[r] = {
            "exploitations": density_by_region[r]["total"],
            "cooperatives": coop_by_region.get(r, 0),
            "marches": marches_by_region.get(r, 0),
        }

    coop_ratios = {}
    for r in regions:
        exp = density_by_region[r]["total"] or 1
        coop_ratios[r] = round(coop_by_region.get(r, 0) / exp * 1000, 2)

    accessibility = compute_accessibility(
        petites if petites is not None and len(petites) > 0 else grandes,
        marches,
        cooperatives,
        pepinieres,
    )

    zaap = zaap_stats(zaap)

    top_prefectures = {}
    for name, gdf in [("exploitations", pd.concat([g for g in [grandes, petites, plantations] if g is not None]) if any(g is not None for g in [grandes, petites, plantations]) else None)]:
        if gdf is not None and len(gdf) > 0 and "prefecture" in gdf.columns:
            top_prefectures = (
                gdf["prefecture"].dropna().value_counts().head(10).to_dict()
            )

    services_by_region = {
        r: {
            "marches": marches_by_region.get(r, 0),
            "cooperatives": coop_by_region.get(r, 0),
            "pepinieres": pepinieres_by_region.get(r, 0),
        }
        for r in regions
    }

    return {
        "kpis": {
            "total_exploitations": total_exploitations,
            "grandes_exploitations": total_grandes,
            "petites_exploitations": total_petites,
            "plantations": total_plantations,
            "zaap_count": zaap["total"],
            "zaap_area_ha": zaap["area_ha"],
            "cooperatives": len(cooperatives) if cooperatives is not None else 0,
            "marches": len(marches) if marches is not None else 0,
            "pepinieres": len(pepinieres) if pepinieres is not None else 0,
        },
        "density": {
            "by_region": density_by_region,
            "top_prefectures": top_prefectures,
            "exploitation_split": {
                "grandes": total_grandes,
                "petites": total_petites,
                "plantations": total_plantations,
            },
        },
        "zaap": zaap,
        "accessibility": accessibility,
        "cooperatives": {
            "by_region": coop_by_region,
            "ratios_per_1000_exploitations": coop_ratios,
        },
        "services_by_region": services_by_region,
        "ml_clusters": kmeans_poles(regions_ml),
    }


def export_geojson(gdf: gpd.GeoDataFrame, name: str) -> None:
    out = PROC_DIR / f"{name}.geojson"
    keep_cols = ["region", "prefecture", "commune"]
    extra = [c for c in gdf.columns if c not in keep_cols and c != "geometry"][:5]
    cols = [c for c in keep_cols + extra if c in gdf.columns] + ["geometry"]
    gdf[cols].to_crs(epsg=4326).to_file(out, driver="GeoJSON")
    print(f"  Exported {out.name} ({len(gdf)} features)")


def main() -> int:
    PROC_DIR.mkdir(parents=True, exist_ok=True)
    EXPORT_DIR.mkdir(parents=True, exist_ok=True)

    print("Loading and processing layers...")
    layers: dict[str, gpd.GeoDataFrame] = {}
    for name in LAYER_FILES:
        gdf = load_layer(name)
        if gdf is not None and len(gdf) > 0:
            layers[name] = gdf
            export_geojson(gdf, name)

    print("Computing indicators...")
    indicators = build_indicators(layers)
    out_path = EXPORT_DIR / "indicators.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(indicators, f, indent=2, ensure_ascii=False)
    print(f"Indicators saved to {out_path}")

    print("Processing agriculture & rural development indicators...")
    try:
        import sys

        script_dir = Path(__file__).resolve().parent
        if str(script_dir) not in sys.path:
            sys.path.insert(0, str(script_dir))
        from process_agriculture_rural import process_agriculture_rural

        rural = process_agriculture_rural()
        indicators["agriculture_rural"] = {
            "indicator_count": rural["indicator_count"],
            "year_range": rural["year_range"],
            "highlights": rural["highlights"][:6],
            "featured": [
                {
                    "code": f["code"],
                    "name": f["name"],
                    "latest": f["latest"],
                    "latest_formatted": f["latest_formatted"],
                    "trend": f["trend"],
                    "category": f["category"],
                }
                for f in rural["featured"]
            ],
        }
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(indicators, f, indent=2, ensure_ascii=False)
        print("  Agriculture rurale intégrée dans indicators.json")
    except Exception as exc:
        print(f"  WARN agriculture_rural: {exc}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
