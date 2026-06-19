"""Statistiques détaillées par couche géographique."""

from __future__ import annotations

from functools import lru_cache

from services.data_loader import LAYER_NAMES, filter_gdf_by_region, load_indicators, load_layer

LAYER_META = {
    "grandes_exploitations": {
        "label": "Grandes exploitations",
        "description": "Établissements agricoles de grande taille recensés au Togo.",
        "color": "#3B82F6",
        "kpi_key": "grandes_exploitations",
    },
    "petites_exploitations": {
        "label": "Petites exploitations",
        "description": "Exploitations familiales et fermes à petite échelle.",
        "color": "#7B3FE4",
        "kpi_key": "petites_exploitations",
    },
    "plantations": {
        "label": "Plantations agricoles",
        "description": "Plantations structurées (cacao, palmier, etc.).",
        "color": "#10B981",
        "kpi_key": "plantations",
    },
    "zaap_formes": {
        "label": "ZAAP — Périmètres",
        "description": "Zones d'Aménagement Agricole Planifiées (formes surfaciques).",
        "color": "#F59E0B",
        "kpi_key": "zaap_count",
    },
    "zaap_champs": {
        "label": "ZAAP — Champs individuels",
        "description": "Parcelles individuelles au sein des ZAAP.",
        "color": "#D97706",
        "kpi_key": None,
    },
    "cooperatives": {
        "label": "Coopératives agricoles",
        "description": "Organisations de producteurs et structures coopératives.",
        "color": "#EC4899",
        "kpi_key": "cooperatives",
    },
    "marches": {
        "label": "Marchés agricoles",
        "description": "Points de commercialisation des produits agricoles.",
        "color": "#EF4444",
        "kpi_key": "marches",
    },
    "pepinieres": {
        "label": "Pépinières",
        "description": "Structures de production et distribution de plants.",
        "color": "#14B8A6",
        "kpi_key": "pepinieres",
    },
}


@lru_cache(maxsize=64)
def analyze_layer(name: str, region: str | None = None) -> dict:
    if name not in LAYER_NAMES:
        return {"error": f"Couche '{name}' inconnue", "available": LAYER_NAMES}

    meta = LAYER_META.get(name, {"label": name, "description": "", "color": "#7B3FE4"})
    indicators = load_indicators()
    kpis = indicators.get("kpis", {})
    gdf = load_layer(name)
    filtered = filter_gdf_by_region(gdf, region) if gdf is not None else None

    total = len(filtered) if filtered is not None else 0
    by_region: dict[str, int] = {}
    by_prefecture: dict[str, int] = {}
    geometry_types: dict[str, int] = {}

    if filtered is not None and len(filtered) > 0:
        if "region" in filtered.columns:
            by_region = {str(k): int(v) for k, v in filtered["region"].dropna().value_counts().items()}
        elif "region_nom_bdd" in filtered.columns:
            by_region = {str(k): int(v) for k, v in filtered["region_nom_bdd"].dropna().value_counts().items()}
        if "prefecture" in filtered.columns:
            by_prefecture = {
                str(k): int(v)
                for k, v in filtered["prefecture"].dropna().value_counts().head(15).items()
            }
        elif "prefecture_nom_bdd" in filtered.columns:
            by_prefecture = {
                str(k): int(v)
                for k, v in filtered["prefecture_nom_bdd"].dropna().value_counts().head(15).items()
            }
        geometry_types = {str(t): int(c) for t, c in filtered.geometry.geom_type.value_counts().items()}

    kpi_key = meta.get("kpi_key")
    region_active = region and region.strip().lower() != "all"
    if region_active:
        display_total = total
    else:
        display_total = kpis.get(kpi_key, total) if kpi_key else total

    extra: dict = {}
    if name in ("grandes_exploitations", "petites_exploitations", "plantations"):
        extra["density"] = indicators.get("density", {})
    if name == "zaap_formes":
        extra["zaap"] = indicators.get("zaap", {})
    if name == "cooperatives":
        extra["cooperatives"] = indicators.get("cooperatives", {})
    if name in ("marches", "pepinieres", "cooperatives"):
        extra["accessibility"] = indicators.get("accessibility", {})
        extra["services_by_region"] = indicators.get("services_by_region", {})

    return {
        "layer": name,
        "label": meta["label"],
        "description": meta["description"],
        "color": meta["color"],
        "total": display_total,
        "sample_count": total,
        "by_region": by_region,
        "top_prefectures": by_prefecture,
        "geometry_types": geometry_types,
        "region_filter": region if region_active else None,
        **extra,
    }
