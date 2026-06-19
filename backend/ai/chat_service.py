"""Assistant conversationnel avec Gemini Flash et fallback rule-based."""

from __future__ import annotations

import os
import re

from services.data_loader import load_indicators

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")


def build_context() -> str:
    data = load_indicators()
    kpis = data.get("kpis", {})
    density = data.get("density", {}).get("by_region", {})
    zaap = data.get("zaap", {})
    access = data.get("accessibility", {})
    coop = data.get("cooperatives", {}).get("by_region", {})
    services = data.get("services_by_region", {})

    lines = [
        "Données AgriInsight Togo (sources: opendata.gouv.tg):",
        f"- Exploitations totales: {kpis.get('total_exploitations', 0)}",
        f"- Grandes: {kpis.get('grandes_exploitations', 0)}, Petites: {kpis.get('petites_exploitations', 0)}, Plantations: {kpis.get('plantations', 0)}",
        f"- ZAAP: {kpis.get('zaap_count', 0)} ({kpis.get('zaap_area_ha', 0)} ha)",
        f"- Coopératives: {kpis.get('cooperatives', 0)}, Marchés: {kpis.get('marches', 0)}, Pépinières: {kpis.get('pepinieres', 0)}",
        f"- Distance moyenne marché: {access.get('avg_distance_marche_km', 0)} km",
        f"- Distance moyenne coopérative: {access.get('avg_distance_coop_km', 0)} km",
        f"- % exploitations < 5km d'un marché: {access.get('pct_within_5km_marche', 0)}%",
        "Densité par région:",
    ]
    for region, stats in density.items():
        lines.append(f"  {region}: {stats.get('total', 0)} exploitations")
    lines.append("Coopératives par région:")
    for region, count in coop.items():
        lines.append(f"  {region}: {count}")
    lines.append("Services par région:")
    for region, s in services.items():
        lines.append(f"  {region}: {s.get('marches', 0)} marchés, {s.get('cooperatives', 0)} coop., {s.get('pepinieres', 0)} pép.")
    if zaap.get("by_region"):
        lines.append("ZAAP par région:")
        for region, count in zaap["by_region"].items():
            lines.append(f"  {region}: {count}")
    return "\n".join(lines)


def rule_based_answer(question: str) -> str:
    data = load_indicators()
    q = question.lower()
    kpis = data.get("kpis", {})
    density = data.get("density", {}).get("by_region", {})
    coop = data.get("cooperatives", {}).get("by_region", {})
    services = data.get("services_by_region", {})
    zaap = data.get("zaap", {})
    access = data.get("accessibility", {})

    if re.search(r"march[ée]", q):
        if "région" in q or "region" in q or "plus" in q:
            best = max(services.items(), key=lambda x: x[1].get("marches", 0), default=None)
            if best:
                return f"La région {best[0]} possède le plus de marchés agricoles ({best[1]['marches']})."
        return f"Le Togo compte {kpis.get('marches', 0)} marchés agricoles recensés."

    if re.search(r"coop[ée]rat", q):
        if "région" in q or "region" in q or "plus" in q:
            best = max(coop.items(), key=lambda x: x[1], default=None)
            if best:
                return f"La région {best[0]} a le réseau coopératif le plus dense ({best[1]} coopératives)."
        low = min(coop.items(), key=lambda x: x[1], default=None)
        if low and ("moins" in q or "peu" in q or "sous" in q):
            return f"Les {low[0]} sont les moins structurées avec seulement {low[1]} coopératives."
        return f"Le Togo compte {kpis.get('cooperatives', 0)} coopératives agricoles."

    if re.search(r"zaap", q):
        if "renforc" in q or "aménag" in q or "couvr" in q:
            by = zaap.get("by_region", {})
            if by:
                low = min(by.items(), key=lambda x: x[1])
                return f"Il serait pertinent de renforcer les ZAAP dans les {low[0]} ({low[1]} ZAAP actuellement)."
        return f"Le Togo dispose de {zaap.get('total', 0)} ZAAP couvrant {zaap.get('area_ha', 0)} hectares."

    if re.search(r"exploitation|densit", q):
        if density:
            top = max(density.items(), key=lambda x: x[1].get("total", 0))
            return f"La région {top[0]} a la plus forte densité avec {top[1]['total']} exploitations."
        return f"Total: {kpis.get('total_exploitations', 0)} exploitations."

    if re.search(r"p[ée]pini", q):
        return f"Le Togo compte {kpis.get('pepinieres', 0)} pépinières. Distance moyenne: {access.get('avg_distance_pepiniere_km', 0)} km."

    if re.search(r"accessib|distance|isol", q):
        return (
            f"Accessibilité moyenne: marché {access.get('avg_distance_marche_km', 0)} km, "
            f"coopérative {access.get('avg_distance_coop_km', 0)} km. "
            f"{access.get('pct_within_5km_marche', 0)}% des exploitations sont à moins de 5 km d'un marché."
        )

    if re.search(r"sous.?serv|déficit|manque", q):
        low_coop = min(coop.items(), key=lambda x: x[1], default=None)
        if low_coop:
            return f"Les {low_coop[0]} sont sous-desservies en coopératives ({low_coop[1]}) et méritent une attention prioritaire."

    return (
        "Je peux répondre sur les exploitations, ZAAP, coopératives, marchés, pépinières et accessibilité au Togo. "
        "Exemple: « Quelle région a le plus de marchés ? » ou « Où renforcer les ZAAP ? »"
    )


def chat_with_gemini(question: str) -> str:
    try:
        import google.generativeai as genai

        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-2.0-flash")
        context = build_context()
        prompt = f"""Tu es l'assistant AgriInsight Togo, expert en données agricoles togolaises.
Réponds en français, de manière concise et factuelle, en t'appuyant UNIQUEMENT sur le contexte ci-dessous.
Si la donnée n'est pas disponible, dis-le clairement.

CONTEXTE:
{context}

QUESTION: {question}

RÉPONSE:"""
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as exc:
        return rule_based_answer(question) + f"\n\n_(Mode hors-ligne — Gemini indisponible: {exc})_"


def answer_question(question: str) -> dict:
    question = question.strip()
    if not question:
        return {"answer": "Veuillez poser une question.", "source": "system"}

    if GEMINI_API_KEY and GEMINI_API_KEY != "your_free_key_from_aistudio_google_com":
        answer = chat_with_gemini(question)
        return {"answer": answer, "source": "gemini"}
    return {"answer": rule_based_answer(question), "source": "rules"}
