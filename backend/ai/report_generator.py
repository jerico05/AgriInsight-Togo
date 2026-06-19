"""Génération de rapports d'analyse — AgriInsight Togo."""

from __future__ import annotations

from datetime import datetime, timezone

from ai.decision_engine import generate_decision_report
from ai.insights_generator import generate_insights
from services.data_loader import load_indicators
from services.layer_analysis import LAYER_META, analyze_layer
from services.rural_development import load_rural_development


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _scope_label(region: str | None) -> str:
    if region and region.strip().lower() != "all":
        return f"Région {region.strip()}"
    return "Togo — toutes les régions"


def _build_report(
    title: str,
    scope: str,
    executive_summary: str,
    sections: list[dict],
) -> dict:
    generated_at = _now_iso()
    md_lines = [
        f"# {title}",
        "",
        f"**Périmètre :** {scope}",
        f"**Généré le :** {datetime.fromisoformat(generated_at).strftime('%d/%m/%Y %H:%M')} UTC",
        "",
        "## Résumé exécutif",
        "",
        executive_summary,
        "",
    ]
    for section in sections:
        md_lines.append(f"## {section['title']}")
        md_lines.append("")
        for bullet in section.get("bullets", []):
            md_lines.append(f"- {bullet}")
        for paragraph in section.get("paragraphs", []):
            md_lines.append(paragraph)
            md_lines.append("")
        md_lines.append("")

    return {
        "title": title,
        "generated_at": generated_at,
        "scope": scope,
        "executive_summary": executive_summary,
        "sections": sections,
        "markdown": "\n".join(md_lines).strip(),
    }


def generate_layer_report(layer: str, region: str | None = None) -> dict:
    analysis = analyze_layer(layer, region=region)
    if "error" in analysis:
        raise ValueError(analysis["error"])

    label = analysis["label"]
    scope = _scope_label(region)
    total = analysis["total"]
    by_region = analysis.get("by_region", {})
    top_prefs = analysis.get("top_prefectures", {})

    top_regions = sorted(by_region.items(), key=lambda x: x[1], reverse=True)[:5]
    top_pref_list = sorted(top_prefs.items(), key=lambda x: x[1], reverse=True)[:10]

    if region and region.strip().lower() != "all":
        executive = (
            f"Analyse de {total:,} entités « {label.lower()} » dans la région {region}. "
            f"{len(top_prefs)} préfecture(s) concernée(s) dans l'échantillon cartographié."
        ).replace(",", " ")
    else:
        lead = top_regions[0] if top_regions else ("—", 0)
        executive = (
            f"Le Togo recense {total:,} {label.lower()}. "
            f"La région {lead[0]} concentre le plus d'entités ({lead[1]:,}). "
            f"Répartition sur {len(by_region)} région(s) administrative(s)."
        ).replace(",", " ")

    sections: list[dict] = [
        {
            "title": "Indicateurs clés",
            "bullets": [
                f"Total recensé : {total:,}".replace(",", " "),
                f"Points affichés sur la carte : {analysis.get('sample_count', total):,}".replace(",", " "),
                f"Régions couvertes : {len(by_region)}",
            ],
        },
    ]

    if top_regions:
        sections.append(
            {
                "title": "Répartition régionale",
                "bullets": [f"{r} : {n:,}".replace(",", " ") for r, n in top_regions],
            }
        )

    if top_pref_list:
        sections.append(
            {
                "title": "Préfectures les plus représentées",
                "bullets": [f"{p} : {n:,}".replace(",", " ") for p, n in top_pref_list],
            }
        )

    geo_types = analysis.get("geometry_types", {})
    if geo_types:
        sections.append(
            {
                "title": "Types de géométrie",
                "bullets": [f"{t} : {c}" for t, c in geo_types.items()],
            }
        )

    access = analysis.get("accessibility")
    if access:
        sections.append(
            {
                "title": "Contexte d'accessibilité (national)",
                "bullets": [
                    f"Distance moyenne au marché : {access.get('avg_distance_marche_km', '—')} km",
                    f"Distance moyenne à la coopérative : {access.get('avg_distance_coop_km', '—')} km",
                    f"Exploitations à moins de 5 km d'un marché : {access.get('pct_within_5km_marche', '—')} %",
                ],
            }
        )

    sections.append(
        {
            "title": "Interprétation",
            "paragraphs": [
                analysis.get("description", ""),
                f"Cette analyse s'appuie sur les données ouvertes opendata.gouv.tg (couche « {layer} »).",
            ],
        }
    )

    return _build_report(
        title=f"Rapport d'analyse — {label}",
        scope=scope,
        executive_summary=executive,
        sections=sections,
    )


def generate_national_report() -> dict:
    data = load_indicators()
    kpis = data.get("kpis", {})
    density = data.get("density", {}).get("by_region", {})
    insights = generate_insights()[:6]

    top_regions = sorted(
        ((r, v.get("total", 0)) for r, v in density.items()),
        key=lambda x: x[1],
        reverse=True,
    )[:3]

    executive = (
        f"Panorama national du secteur agricole togolais : {kpis.get('total_exploitations', 0):,} exploitations, "
        f"{kpis.get('zaap_count', 0)} ZAAP, {kpis.get('cooperatives', 0):,} coopératives et "
        f"{kpis.get('marches', 0):,} marchés recensés."
    ).replace(",", " ")

    sections: list[dict] = [
        {
            "title": "Indicateurs nationaux",
            "bullets": [
                f"Exploitations : {kpis.get('total_exploitations', 0):,}".replace(",", " "),
                f"  — Petites : {kpis.get('petites_exploitations', 0):,}".replace(",", " "),
                f"  — Plantations : {kpis.get('plantations', 0):,}".replace(",", " "),
                f"  — Grandes : {kpis.get('grandes_exploitations', 0):,}".replace(",", " "),
                f"ZAAP : {kpis.get('zaap_count', 0)} ({kpis.get('zaap_area_ha', 0):,.0f} ha)".replace(",", " "),
                f"Coopératives : {kpis.get('cooperatives', 0):,}".replace(",", " "),
                f"Marchés : {kpis.get('marches', 0):,}".replace(",", " "),
                f"Pépinières : {kpis.get('pepinieres', 0):,}".replace(",", " "),
            ],
        },
        {
            "title": "Régions les plus denses (exploitations)",
            "bullets": [f"{r} : {n:,}".replace(",", " ") for r, n in top_regions],
        },
        {
            "title": "Insights automatiques",
            "bullets": insights,
        },
    ]

    access = data.get("accessibility", {})
    if access:
        sections.insert(
            2,
            {
                "title": "Accessibilité aux services",
                "bullets": [
                    f"Distance moyenne au marché : {access.get('avg_distance_marche_km')} km",
                    f"Distance moyenne à la coopérative : {access.get('avg_distance_coop_km')} km",
                    f"Distance moyenne à la pépinière : {access.get('avg_distance_pepiniere_km')} km",
                    f"Part des exploitations à moins de 5 km d'un marché : {access.get('pct_within_5km_marche')} %",
                ],
            },
        )

    return _build_report(
        title="Rapport national — Agriculture Togo",
        scope="Togo — vue d'ensemble",
        executive_summary=executive,
        sections=sections,
    )


def generate_accessibility_report() -> dict:
    data = load_indicators()
    access = data.get("accessibility", {})
    services = data.get("services_by_region", {})

    executive = (
        f"Analyse d'accessibilité basée sur {access.get('sample_size', 500)} exploitations échantillonnées. "
        f"Distance moyenne au marché : {access.get('avg_distance_marche_km')} km ; "
        f"{access.get('pct_within_5km_marche')} % des exploitations sont à moins de 5 km d'un marché."
    )

    service_lines = []
    for region, svc in sorted(services.items()):
        service_lines.append(
            f"{region} — marchés : {svc.get('marches', 0)}, "
            f"coopératives : {svc.get('cooperatives', 0)}, "
            f"pépinières : {svc.get('pepinieres', 0)}"
        )

    sections = [
        {
            "title": "Distances moyennes",
            "bullets": [
                f"Marché le plus proche : {access.get('avg_distance_marche_km')} km",
                f"Coopérative la plus proche : {access.get('avg_distance_coop_km')} km",
                f"Pépinière la plus proche : {access.get('avg_distance_pepiniere_km')} km",
                f"Exploitations à moins de 5 km d'un marché : {access.get('pct_within_5km_marche')} %",
            ],
        },
        {
            "title": "Services par région",
            "bullets": service_lines,
        },
        {
            "title": "Recommandations",
            "bullets": [
                "Renforcer les marchés dans les zones à forte densité et faible couverture.",
                "Développer le maillage coopératif dans les régions sous-équipées.",
                "Améliorer l'accès aux pépinières pour réduire les distances aux intrants.",
            ],
        },
    ]

    return _build_report(
        title="Rapport d'analyse — Accessibilité aux services",
        scope="Togo — toutes les régions",
        executive_summary=executive,
        sections=sections,
    )


def generate_rural_development_report() -> dict:
    rural = load_rural_development()
    featured = rural.get("featured", [])

    executive = (
        f"Analyse de {rural.get('indicator_count', 0)} indicateurs de développement rural "
        f"({rural.get('observation_count', 0):,} observations, "
        f"période {rural.get('year_range', ['—', '—'])[0]}–{rural.get('year_range', ['—', '—'])[-1]})."
    ).replace(",", " ")

    sections: list[dict] = [
        {
            "title": "Indicateurs phares",
            "bullets": rural.get("highlights", [])[:8],
        },
        {
            "title": "Catégories couvertes",
            "bullets": [f"{cat} : {n} indicateur(s)" for cat, n in rural.get("categories", {}).items()],
        },
    ]

    if featured:
        sections.append(
            {
                "title": "Dernières valeurs (sélection)",
                "bullets": [
                    f"{ind['name']} : {ind['latest_formatted']} ({ind['latest']['year']})"
                    for ind in featured[:6]
                ],
            }
        )

    return _build_report(
        title="Rapport — Agriculture & Développement Rural",
        scope="Togo — indicateurs nationaux",
        executive_summary=executive,
        sections=sections,
    )


def generate_decision_report_unified() -> dict:
    raw = generate_decision_report()
    sections: list[dict] = [
        {
            "title": "Zones prioritaires",
            "bullets": [
                f"{r['region']} — score {r['score']}/100 (priorité {r['priority'].lower()})"
                for r in raw.get("priority_regions", [])
            ],
        },
        {
            "title": "Recommandations",
            "bullets": raw.get("recommendations", []),
        },
    ]

    if raw.get("critical_zones"):
        sections.insert(
            1,
            {
                "title": "Zones critiques",
                "bullets": [z["summary"] for z in raw["critical_zones"]],
            },
        )

    infra = raw.get("infrastructure", {})
    if infra:
        infra_bullets = []
        labels = {
            "marches": "Marchés",
            "cooperatives": "Coopératives",
            "pepinieres": "Pépinières",
            "zaap": "ZAAP",
        }
        for key, label in labels.items():
            for item in infra.get(key, [])[:2]:
                infra_bullets.append(f"{label} — {item['region']} ({item['score']}/100)")
        sections.append({"title": "Infrastructures à créer", "bullets": infra_bullets})

    report = _build_report(
        title=raw.get("title", "Rapport IA — Aide à la décision"),
        scope="Togo — analyse territoriale",
        executive_summary=raw.get("executive_summary", ""),
        sections=sections,
    )
    report["decision"] = raw
    return report
