"""Charge indicators.json et GeoJSON depuis data/."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

import geopandas as gpd

ROOT = Path(__file__).resolve().parent.parent.parent
EXPORT_DIR = ROOT / "data" / "exports"
PROC_DIR = ROOT / "data" / "processed"

LAYER_NAMES = [
    "grandes_exploitations",
    "petites_exploitations",
    "plantations",
    "zaap_formes",
    "zaap_champs",
    "cooperatives",
    "marches",
    "pepinieres",
]

# Objectif politique national (Feuille de route 2025) — référentiel officiel
ZAAP_NATIONAL_TARGET = 400
ZAAP_TARGET_LABEL = "Feuille de route 2025"

_indicators_cache: tuple[float, dict] | None = None
_geojson_cache: dict[tuple[str, str | None, int], dict] = {}


def load_indicators() -> dict:
    global _indicators_cache
    path = EXPORT_DIR / "indicators.json"
    mtime = path.stat().st_mtime if path.exists() else 0.0
    if _indicators_cache is not None and _indicators_cache[0] == mtime:
        return _indicators_cache[1]

    if not path.exists():
        data = {
            "kpis": {},
            "density": {},
            "zaap": {},
            "accessibility": {},
            "cooperatives": {},
            "services_by_region": {},
            "ml_clusters": [],
        }
    else:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)

    _indicators_cache = (mtime, data)
    return data


@lru_cache(maxsize=len(LAYER_NAMES))
def load_layer(name: str) -> gpd.GeoDataFrame | None:
    path = PROC_DIR / f"{name}.geojson"
    if not path.exists():
        return None
    return gpd.read_file(path)


def _region_series(gdf: gpd.GeoDataFrame) -> "gpd.GeoSeries | None":
    if "region" in gdf.columns:
        col = gdf["region"]
    elif "region_nom_bdd" in gdf.columns:
        col = gdf["region_nom_bdd"]
    else:
        return None
    return col.fillna("").astype(str).str.strip()


def filter_gdf_by_region(gdf: gpd.GeoDataFrame, region: str | None) -> gpd.GeoDataFrame:
    if not region or region.strip().lower() == "all":
        return gdf
    series = _region_series(gdf)
    if series is None:
        return gdf.iloc[0:0]
    mask = series.str.lower() == region.strip().lower()
    return gdf[mask]


def layer_to_geojson(name: str, region: str | None = None, limit: int = 2000) -> dict:
    cache_key = (name, region, limit)
    if cache_key in _geojson_cache:
        return _geojson_cache[cache_key]

    gdf = load_layer(name)
    if gdf is None or len(gdf) == 0:
        result: dict = {"type": "FeatureCollection", "features": []}
    else:
        gdf = filter_gdf_by_region(gdf, region)
        if len(gdf) == 0:
            result = {"type": "FeatureCollection", "features": []}
        else:
            if len(gdf) > limit:
                gdf = gdf.sample(limit, random_state=42)
            result = json.loads(gdf.to_json())

    _geojson_cache[cache_key] = result
    return result


def enrich_zaap(zaap: dict) -> dict:
    """Ajoute objectif national et progression depuis les données recensées."""
    total = int(zaap.get("total", 0))
    target = int(zaap.get("national_target", ZAAP_NATIONAL_TARGET))
    progress_pct = round(total / target * 100, 1) if target > 0 else 0.0
    return {
        **zaap,
        "national_target": target,
        "target_label": zaap.get("target_label", ZAAP_TARGET_LABEL),
        "progress_pct": progress_pct,
    }
