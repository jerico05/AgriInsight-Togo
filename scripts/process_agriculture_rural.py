"""Nettoyage et export des indicateurs Agriculture & Développement Rural (Togo)."""

from __future__ import annotations

import json
import re
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parent.parent
RAW_PATH = ROOT / "data" / "raw" / "agriculture_rural.csv"
EXPORT_PATH = ROOT / "data" / "exports" / "agriculture_rural.json"

CATEGORY_RULES: list[tuple[str, str]] = [
    (r"^AG\.LND|^AG\.SRF", "Foncier & ressources"),
    (r"^AG\.PRD|^AG\.YLD", "Production agricole"),
    (r"^AG\.CON", "Intrants & fertilisation"),
    (r"^SL\.AGR|^EN\.AGR", "Emploi agricole"),
    (r"^SP\.RUR", "Population rurale"),
    (r"^NV\.AGR", "Économie agricole"),
    (r"^TM\.VAL|^TX\.VAL", "Commerce agricole"),
    (r"^ER\.H2O|^AG\.LND\.FRST", "Eau & environnement"),
    (r"^EG\.ELC", "Infrastructures rurales"),
]

FEATURED_CODES = [
    "AG.LND.AGRI.ZS",
    "SL.AGR.EMPL.ZS",
    "AG.YLD.CREL.KG",
    "AG.CON.FERT.ZS",
    "NV.AGR.TOTL.ZS",
    "SP.RUR.TOTL.ZS",
    "AG.PRD.FOOD.XD",
    "EG.ELC.ACCS.RU.ZS",
]

INDICATOR_NAMES_FR: dict[str, str] = {
    "AG.CON.FERT.PT.ZS": "Consommation d'engrais (% de la production nationale)",
    "AG.CON.FERT.ZS": "Consommation d'engrais (kg par hectare de terres arables)",
    "AG.LND.AGRI.K2": "Terres agricoles (km²)",
    "AG.LND.AGRI.ZS": "Terres agricoles (% de la superficie)",
    "AG.LND.ARBL.HA": "Terres arables (hectares)",
    "AG.LND.ARBL.HA.PC": "Terres arables (hectares par habitant)",
    "AG.LND.ARBL.ZS": "Terres arables (% de la superficie)",
    "AG.LND.CREL.HA": "Superficie céréalière (hectares)",
    "AG.LND.CROP.ZS": "Cultures permanentes (% de la superficie)",
    "AG.LND.EL5M.RU.K2": "Terres rurales sous 5 m d'altitude (km²)",
    "AG.LND.EL5M.RU.ZS": "Terres rurales sous 5 m (% de la superficie)",
    "AG.LND.FRST.K2": "Surface forestière (km²)",
    "AG.LND.FRST.ZS": "Surface forestière (% de la superficie)",
    "AG.LND.PRCP.MM": "Précipitations moyennes (mm/an)",
    "AG.LND.TOTL.K2": "Superficie terrestre (km²)",
    "AG.LND.TOTL.RU.K2": "Terres rurales (km²)",
    "AG.PRD.CREL.MT": "Production céréalière (tonnes)",
    "AG.PRD.CROP.XD": "Indice de production agricole (2014-2016 = 100)",
    "AG.PRD.FOOD.XD": "Indice de production alimentaire (2014-2016 = 100)",
    "AG.PRD.LVSK.XD": "Indice de production animale (2014-2016 = 100)",
    "AG.SRF.TOTL.K2": "Superficie totale du pays (km²)",
    "AG.YLD.CREL.KG": "Rendement céréalier (kg/ha)",
    "EG.ELC.ACCS.RU.ZS": "Accès à l'électricité en milieu rural (% de la pop. rurale)",
    "EN.AGR.EMPL": "Population active en agriculture (effectif)",
    "EN.POP.EL5M.RU.ZS": "Population rurale en zone sous 5 m (% du total)",
    "ER.H2O.FWAG.ZS": "Prélèvements d'eau douce — agriculture (% du total)",
    "NV.AGR.TOTL.CD": "Valeur ajoutée agriculture, sylviculture et pêche (USD)",
    "NV.AGR.TOTL.ZS": "Valeur ajoutée agricole (% du PIB)",
    "SL.AGR.EMPL.FE.ZS": "Emploi agricole féminin (% de l'emploi féminin)",
    "SL.AGR.EMPL.MA.ZS": "Emploi agricole masculin (% de l'emploi masculin)",
    "SL.AGR.EMPL.ZS": "Emploi dans l'agriculture (% de l'emploi total)",
    "SP.RUR.TOTL": "Population rurale",
    "SP.RUR.TOTL.ZG": "Croissance de la population rurale (%/an)",
    "SP.RUR.TOTL.ZS": "Population rurale (% de la population)",
    "TM.VAL.AGRI.ZS.UN": "Importations de matières agricoles (% des importations)",
    "TX.VAL.AGRI.ZS.UN": "Exportations de matières agricoles (% des exportations)",
}


def translate_name(code: str, name_en: str) -> str:
    return INDICATOR_NAMES_FR.get(code, name_en)


def categorize(code: str) -> str:
    for pattern, label in CATEGORY_RULES:
        if re.match(pattern, code):
            return label
    return "Autres indicateurs"


def infer_unit(name: str, code: str) -> str:
    n = name.lower()
    if "%" in name or n.endswith("(%)"):
        return "%"
    if "metric tons" in n or "tonnes" in n:
        return "t"
    if "hectare" in n or "ha" in n.split():
        return "ha"
    if "sq. km" in n or "km2" in n:
        return "km²"
    if "mm per year" in n:
        return "mm/an"
    if "us$" in n or "current us$" in n:
        return "USD"
    if "index" in n:
        return "indice"
    if "number" in n or "population" in n:
        return "personnes"
    if "PT.ZS" in code:
        return "%"
    if ".ZG" in code:
        return "%/an"
    return ""


def compute_trend(series: list[dict]) -> str:
    if len(series) < 2:
        return "stable"
    recent = series[-1]["value"]
    past = series[-6]["value"] if len(series) >= 6 else series[0]["value"]
    if past == 0:
        return "stable"
    delta = (recent - past) / abs(past) * 100
    if delta > 5:
        return "up"
    if delta < -5:
        return "down"
    return "stable"


def format_value(value: float, unit: str) -> str:
    if unit == "%":
        return f"{value:.1f} %"
    if unit == "indice":
        return f"{value:.1f}"
    if unit == "USD":
        if abs(value) >= 1_000_000_000:
            return f"{value / 1_000_000_000:.2f} Md USD"
        if abs(value) >= 1_000_000:
            return f"{value / 1_000_000:.1f} M USD"
        return f"{value:,.0f} USD"
    if abs(value) >= 1_000_000:
        return f"{value:,.0f}"
    if abs(value) >= 100:
        return f"{value:,.1f}"
    return f"{value:.2f}"


def load_and_clean(path: Path | None = None) -> pd.DataFrame:
    src = path or RAW_PATH
    if not src.exists():
        raise FileNotFoundError(f"Fichier introuvable: {src}")

    df = pd.read_csv(src, skiprows=[1])
    df = df.rename(
        columns={
            "Country Name": "country",
            "Country ISO3": "iso3",
            "Year": "year",
            "Indicator Name": "name",
            "Indicator Code": "code",
            "Value": "value",
        }
    )
    df["year"] = pd.to_numeric(df["year"], errors="coerce")
    df["value"] = pd.to_numeric(df["value"], errors="coerce")
    df = df.dropna(subset=["year", "code", "value"])
    df["year"] = df["year"].astype(int)
    df = df[df["iso3"] == "TGO"].copy()
    df = df.drop_duplicates(subset=["code", "year"], keep="last")
    df = df.sort_values(["code", "year"])
    return df


def build_export(df: pd.DataFrame) -> dict:
    indicators: list[dict] = []
    by_category: dict[str, list[str]] = {}

    for code, group in df.groupby("code"):
        name_en = str(group["name"].iloc[-1])
        name = translate_name(code, name_en)
        unit = infer_unit(name_en, code)
        category = categorize(code)
        series = [
            {"year": int(r.year), "value": round(float(r.value), 4)}
            for r in group.itertuples()
        ]
        latest = series[-1]
        trend = compute_trend(series)
        entry = {
            "code": code,
            "name": name,
            "name_en": name_en,
            "category": category,
            "unit": unit,
            "series": series,
            "latest": latest,
            "latest_formatted": format_value(latest["value"], unit),
            "trend": trend,
            "points": len(series),
            "year_min": series[0]["year"],
            "year_max": latest["year"],
        }
        indicators.append(entry)
        by_category.setdefault(category, []).append(code)

    featured = [i for i in indicators if i["code"] in FEATURED_CODES]
    featured.sort(key=lambda x: FEATURED_CODES.index(x["code"]))

    highlights = []
    for ind in featured:
        trend_fr = {"up": "à la hausse", "down": "à la baisse", "stable": "stable"}.get(ind["trend"], "stable")
        highlights.append(
            f"{ind['name']} : {ind['latest_formatted']} ({ind['latest']['year']}, tendance {trend_fr} sur 5 ans)."
        )

    return {
        "source": "opendata.gouv.tg — Agriculture & Développement Rural",
        "country": "Togo",
        "iso3": "TGO",
        "indicator_count": len(indicators),
        "observation_count": len(df),
        "year_range": [int(df["year"].min()), int(df["year"].max())],
        "categories": {k: len(v) for k, v in sorted(by_category.items())},
        "featured": featured,
        "highlights": highlights,
        "indicators": indicators,
        "audit": {
            "lignes_doublons_supprimees": True,
            "ligne_metadonnees_hdx_ignoree": True,
            "valeurs_nulles_supprimees": True,
            "lignes_hors_togo_supprimees": True,
        },
    }


def process_agriculture_rural(source: Path | None = None) -> dict:
    df = load_and_clean(source)
    payload = build_export(df)
    EXPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(EXPORT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
    return payload


def main() -> int:
    print(f"Processing {RAW_PATH.name}...")
    payload = process_agriculture_rural()
    print(f"  {payload['indicator_count']} indicators, {payload['observation_count']} observations")
    print(f"  Years {payload['year_range'][0]}-{payload['year_range'][1]}")
    print(f"  Exported -> {EXPORT_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
