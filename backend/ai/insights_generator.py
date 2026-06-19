"""Génération d'insights textuels à partir des indicateurs."""

from __future__ import annotations

from services.data_loader import load_indicators


def generate_insights() -> list[str]:
    data = load_indicators()
    insights: list[str] = []
    kpis = data.get("kpis", {})
    density = data.get("density", {}).get("by_region", {})
    zaap = data.get("zaap", {})
    access = data.get("accessibility", {})
    coop = data.get("cooperatives", {}).get("by_region", {})

    if density:
        top_region = max(density.items(), key=lambda x: x[1].get("total", 0))
        insights.append(
            f"La région {top_region[0]} concentre le plus d'exploitations "
            f"({top_region[1].get('total', 0):,} au total), ce qui en fait un pôle agricole majeur."
        )

    if zaap.get("total"):
        insights.append(
            f"Le Togo recense {zaap['total']} ZAAP couvrant environ "
            f"{zaap.get('area_ha', 0):,.0f} hectares de terres aménagées."
        )

    if access.get("avg_distance_marche_km"):
        insights.append(
            f"La distance moyenne au marché le plus proche est de "
            f"{access['avg_distance_marche_km']} km "
            f"({access.get('pct_within_5km_marche', 0)}% des exploitations à moins de 5 km)."
        )

    if coop:
        top_coop = max(coop.items(), key=lambda x: x[1])
        low_coop = min(coop.items(), key=lambda x: x[1])
        insights.append(
            f"Les {top_coop[0]} comptent {top_coop[1]} coopératives, "
            f"tandis que les {low_coop[0]} n'en ont que {low_coop[1]} — "
            f"signalant un déséquilibre dans l'organisation des producteurs."
        )

    if access.get("avg_distance_pepiniere_km", 0) > 15:
        insights.append(
            "Certaines zones présentent une faible accessibilité aux pépinières, "
            "ce qui peut limiter l'accès aux intrants agricoles de qualité."
        )

    clusters = data.get("ml_clusters", [])
    if clusters:
        cluster_groups: dict[int, list[str]] = {}
        for c in clusters:
            cluster_groups.setdefault(c["cluster"], []).append(c["region"])
        for cid, regions in cluster_groups.items():
            if len(regions) >= 2:
                insights.append(
                    f"Le cluster agricole {cid + 1} regroupe les régions {', '.join(regions)} "
                    f"avec des profils similaires en densité et services."
                )
                break

    rural = data.get("agriculture_rural", {})
    for line in rural.get("highlights", [])[:2]:
        insights.append(line)

    if not insights:
        insights.append(
            "Exécutez scripts/preprocess.py pour générer les indicateurs à partir des données officielles."
        )

    return insights
