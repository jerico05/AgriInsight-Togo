"""Moteur IA d'aide à la décision territoriale — AgriInsight Togo."""

from __future__ import annotations

from functools import lru_cache

from services.data_loader import load_indicators

REGIONS = ["Maritime", "Plateaux", "Centrale", "Kara", "Savanes"]

WEIGHTS = {
    "density": 0.40,
    "market_access": 0.25,
    "cooperatives": 0.15,
    "zaap": 0.10,
    "rural_dev": 0.10,
}

PRIORITY_LABELS = [
    (80, "Très élevée"),
    (60, "Élevée"),
    (40, "Moyenne"),
    (0, "Faible"),
]


def _norm(values: list[float]) -> list[float]:
    mx = max(values) if values else 1.0
    if mx <= 0:
        return [0.0] * len(values)
    return [v / mx for v in values]


def _priority_label(score: float) -> str:
    for threshold, label in PRIORITY_LABELS:
        if score >= threshold:
            return label
    return "Faible"


def _region_profiles(data: dict) -> list[dict]:
    density = data.get("density", {}).get("by_region", {})
    services = data.get("services_by_region", {})
    zaap = data.get("zaap", {}).get("by_region", {})
    coop_ratios = data.get("cooperatives", {}).get("ratios_per_1000_exploitations", {})

    exploitations = [float(density.get(r, {}).get("total", 0)) for r in REGIONS]
    marches = [float(services.get(r, {}).get("marches", 0)) for r in REGIONS]
    cooperatives = [float(services.get(r, {}).get("cooperatives", 0)) for r in REGIONS]
    pepinieres = [float(services.get(r, {}).get("pepinieres", 0)) for r in REGIONS]
    zaap_counts = [float(zaap.get(r, 0)) for r in REGIONS]

    marches_per_1k = [m / max(e, 1) * 1000 for m, e in zip(marches, exploitations)]
    coop_per_1k = [float(coop_ratios.get(r, 0)) for r in REGIONS]
    pep_per_1k = [p / max(e, 1) * 1000 for p, e in zip(pepinieres, exploitations)]
    zaap_per_1k = [z / max(e, 1) * 1000 for z, e in zip(zaap_counts, exploitations)]
    infra_per_1k = [
        (marches[i] + cooperatives[i] + pepinieres[i]) / max(exploitations[i], 1) * 1000
        for i in range(len(REGIONS))
    ]

    n_density = _norm(exploitations)
    n_market_need = [1 - v for v in _norm(marches_per_1k)]
    n_coop_need = [1 - v for v in _norm(coop_per_1k)]
    n_pep_need = [1 - v for v in _norm(pep_per_1k)]
    n_zaap_need = [1 - v for v in _norm(zaap_per_1k)]
    n_rural_need = [1 - v for v in _norm(infra_per_1k)]

    profiles: list[dict] = []
    for i, region in enumerate(REGIONS):
        score = round(
            100
            * (
                WEIGHTS["density"] * n_density[i]
                + WEIGHTS["market_access"] * n_market_need[i]
                + WEIGHTS["cooperatives"] * n_coop_need[i]
                + WEIGHTS["zaap"] * n_zaap_need[i]
                + WEIGHTS["rural_dev"] * n_rural_need[i]
            ),
            1,
        )
        profiles.append(
            {
                "region": region,
                "score": score,
                "priority": _priority_label(score),
                "exploitations": int(exploitations[i]),
                "marches": int(marches[i]),
                "cooperatives": int(cooperatives[i]),
                "pepinieres": int(pepinieres[i]),
                "zaap": int(zaap_counts[i]),
                "marches_per_1000": round(marches_per_1k[i], 2),
                "cooperatives_per_1000": round(coop_per_1k[i], 2),
                "pepinieres_per_1000": round(pep_per_1k[i], 2),
                "zaap_per_1000": round(zaap_per_1k[i], 2),
                "components": {
                    "densite_agricole": round(n_density[i] * 100, 1),
                    "besoin_marches": round(n_market_need[i] * 100, 1),
                    "besoin_cooperatives": round(n_coop_need[i] * 100, 1),
                    "besoin_zaap": round(n_zaap_need[i] * 100, 1),
                    "besoin_pepinieres": round(n_pep_need[i] * 100, 1),
                    "besoin_developpement_rural": round(n_rural_need[i] * 100, 1),
                },
            }
        )

    profiles.sort(key=lambda x: x["score"], reverse=True)
    for rank, p in enumerate(profiles, start=1):
        p["rank"] = rank

    return profiles


def _recommend(
    profiles: list[dict],
    kind: str,
    component_key: str,
    density_weight: float = 0.55,
    need_weight: float = 0.45,
) -> list[dict]:
    scored = []
    for p in profiles:
        need = p["components"][component_key] / 100
        density = p["components"]["densite_agricole"] / 100
        rec_score = round(100 * (density_weight * density + need_weight * need), 1)
        scored.append({**p, "recommendation_score": rec_score})

    scored.sort(key=lambda x: x["recommendation_score"], reverse=True)
    labels = {
        "marches": "Nouveau marché recommandé",
        "cooperatives": "Nouvelle coopérative recommandée",
        "pepinieres": "Nouvelle pépinière recommandée",
        "zaap": "Extension ZAAP recommandée",
    }
    reasons = {
        "marches": (
            "Forte densité agricole ({exp:,} exploitations) et couverture marchande "
            "insuffisante ({mar} marchés, soit {ratio:.0f}/1 000 exploitations)."
        ),
        "cooperatives": (
            "Nombre élevé d'exploitations ({exp:,}) pour seulement {coop:,} coopératives "
            "({ratio:.0f}/1 000 exploitations)."
        ),
        "pepinieres": (
            "Activité agricole importante ({exp:,} exploitations) avec accès limité aux intrants "
            "({pep} pépinières, {ratio:.0f}/1 000 exploitations)."
        ),
        "zaap": (
            "Pression foncière agricole ({exp:,} exploitations) et faible couverture ZAAP "
            "({zaap} zones, {ratio:.1f}/1 000 exploitations)."
        ),
    }

    out = []
    for item in scored[:4]:
        r = item["region"]
        reason_tpl = reasons[kind]
        if kind == "marches":
            reason = reason_tpl.format(
                exp=item["exploitations"],
                mar=item["marches"],
                ratio=item["marches_per_1000"],
            )
        elif kind == "cooperatives":
            reason = reason_tpl.format(
                exp=item["exploitations"],
                coop=item["cooperatives"],
                ratio=item["cooperatives_per_1000"],
            )
        elif kind == "pepinieres":
            reason = reason_tpl.format(
                exp=item["exploitations"],
                pep=item["pepinieres"],
                ratio=item["pepinieres_per_1000"],
            )
        else:
            reason = reason_tpl.format(
                exp=item["exploitations"],
                zaap=item["zaap"],
                ratio=item["zaap_per_1000"],
            )

        out.append(
            {
                "region": r,
                "score": item["recommendation_score"],
                "label": labels[kind],
                "reason": reason,
                "priority": item["priority"],
            }
        )
    return out


def _critical_zones(profiles: list[dict]) -> list[dict]:
    critical = []
    for p in profiles:
        d = p["components"]["densite_agricole"]
        m = p["components"]["besoin_marches"]
        c = p["components"]["besoin_cooperatives"]
        if d >= 50 and m >= 55 and c >= 50:
            critical.append(
                {
                    "region": p["region"],
                    "score": p["score"],
                    "priority": p["priority"],
                    "deficits": [
                        "Densité agricole élevée",
                        "Distance marchés élevée (couverture faible)",
                        "Réseau coopératif insuffisant",
                    ],
                    "summary": (
                        f"{p['region']} : forte production agricole mais commercialisation "
                        f"et structuration des producteurs déficitaires."
                    ),
                }
            )
    return critical


def _insights(profiles: list[dict], critical: list[dict], recommendations: dict) -> list[str]:
    insights: list[str] = []
    if profiles:
        top = profiles[0]
        insights.append(
            f"La région {top['region']} obtient le score de priorité le plus élevé ({top['score']}/100, "
            f"priorité {top['priority'].lower()}) compte tenu de la densité agricole et des déficits d'accès."
        )

    low = profiles[-1] if len(profiles) > 1 else None
    if low and low["score"] < 50:
        insights.append(
            f"Les {low['region']} bénéficient d'une couverture relativement plus équilibrée "
            f"en infrastructures agricoles (score {low['score']}/100)."
        )

    for zone in critical[:2]:
        insights.append(zone["summary"])

    marches_top = recommendations.get("marches", [])
    if marches_top:
        insights.append(
            f"Il est recommandé de renforcer le réseau de marchés dans les {marches_top[0]['region']} "
            f"afin de réduire les distances de commercialisation."
        )

    coop_top = recommendations.get("cooperatives", [])
    if len(coop_top) > 1:
        insights.append(
            f"Le développement de nouvelles coopératives dans les {coop_top[0]['region']} et "
            f"les {coop_top[1]['region']} pourrait améliorer la structuration des producteurs."
        )

    return insights


def _report(profiles: list[dict], critical: list[dict], recommendations: dict, insights: list[str]) -> dict:
    top3 = profiles[:3]
    executive = (
        f"Analyse décisionnelle sur {len(REGIONS)} régions togolaises. "
        f"Les territoires prioritaires sont : {', '.join(p['region'] for p in top3)}. "
        f"{len(critical)} zone(s) critique(s) identifiée(s) nécessitant une intervention coordonnée "
        f"sur les marchés, coopératives et aménagements agricoles."
    )

    actions = []
    for kind, items in recommendations.items():
        for item in items[:2]:
            actions.append(f"{item['label']} — {item['region']} : {item['reason']}")

    return {
        "executive_summary": executive,
        "priority_regions": [
            {
                "region": p["region"],
                "score": p["score"],
                "priority": p["priority"],
                "rank": p["rank"],
            }
            for p in profiles
        ],
        "recommendations": actions,
        "infrastructure": recommendations,
        "critical_zones": critical,
        "insights": insights,
        "generated_at": None,
    }


@lru_cache(maxsize=1)
def run_decision_analysis() -> dict:
    data = load_indicators()
    profiles = _region_profiles(data)

    recommendations = {
        "marches": _recommend(profiles, "marches", "besoin_marches"),
        "cooperatives": _recommend(profiles, "cooperatives", "besoin_cooperatives"),
        "pepinieres": _recommend(profiles, "pepinieres", "besoin_pepinieres"),
        "zaap": _recommend(profiles, "zaap", "besoin_zaap"),
    }

    critical = _critical_zones(profiles)
    insights = _insights(profiles, critical, recommendations)
    report = _report(profiles, critical, recommendations, insights)

    accessibility = data.get("accessibility", {})
    rural = data.get("agriculture_rural", {})

    return {
        "module": "Aide à la décision agricole",
        "methodology": {
            "formula": "40 % densité + 25 % accessibilité marchés + 15 % coopératives + 10 % ZAAP + 10 % développement rural",
            "weights": [
                {"key": "density", "pct": int(WEIGHTS["density"] * 100), "label": "densité"},
                {"key": "market_access", "pct": int(WEIGHTS["market_access"] * 100), "label": "marchés"},
                {"key": "cooperatives", "pct": int(WEIGHTS["cooperatives"] * 100), "label": "coopératives"},
                {"key": "zaap", "pct": int(WEIGHTS["zaap"] * 100), "label": "ZAAP"},
                {"key": "rural_dev", "pct": int(WEIGHTS["rural_dev"] * 100), "label": "développement rural"},
            ],
            "priority_scale": [
                {"min": 80, "label": "Très élevée"},
                {"min": 60, "label": "Élevée"},
                {"min": 40, "label": "Moyenne"},
                {"min": 0, "label": "Faible"},
            ],
        },
        "national_context": {
            "avg_distance_marche_km": accessibility.get("avg_distance_marche_km"),
            "avg_distance_coop_km": accessibility.get("avg_distance_coop_km"),
            "avg_distance_pepiniere_km": accessibility.get("avg_distance_pepiniere_km"),
            "rural_indicators": rural.get("indicator_count", 0),
        },
        "priority_regions": profiles,
        "recommendations": recommendations,
        "critical_zones": critical,
        "insights": insights,
        "report": report,
    }


def generate_decision_report() -> dict:
    analysis = run_decision_analysis()
    from datetime import datetime, timezone

    report = dict(analysis["report"])
    report["generated_at"] = datetime.now(timezone.utc).isoformat()
    report["title"] = "Rapport IA — Aide à la décision agricole (Togo)"
    return report
