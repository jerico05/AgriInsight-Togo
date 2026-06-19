/** Libellés français des indicateurs Agriculture & Développement Rural (codes Banque mondiale). */
export const INDICATOR_LABELS_FR: Record<string, string> = {
  'AG.CON.FERT.PT.ZS': "Consommation d'engrais (% de la production nationale)",
  'AG.CON.FERT.ZS': "Consommation d'engrais (kg par hectare de terres arables)",
  'AG.LND.AGRI.K2': 'Terres agricoles (km²)',
  'AG.LND.AGRI.ZS': 'Terres agricoles (% de la superficie)',
  'AG.LND.ARBL.HA': 'Terres arables (hectares)',
  'AG.LND.ARBL.HA.PC': 'Terres arables (hectares par habitant)',
  'AG.LND.ARBL.ZS': 'Terres arables (% de la superficie)',
  'AG.LND.CREL.HA': 'Superficie céréalière (hectares)',
  'AG.LND.CROP.ZS': 'Cultures permanentes (% de la superficie)',
  'AG.LND.EL5M.RU.K2': "Terres rurales sous 5 m d'altitude (km²)",
  'AG.LND.EL5M.RU.ZS': 'Terres rurales sous 5 m (% de la superficie)',
  'AG.LND.FRST.K2': 'Surface forestière (km²)',
  'AG.LND.FRST.ZS': 'Surface forestière (% de la superficie)',
  'AG.LND.PRCP.MM': 'Précipitations moyennes (mm/an)',
  'AG.LND.TOTL.K2': 'Superficie terrestre (km²)',
  'AG.LND.TOTL.RU.K2': 'Terres rurales (km²)',
  'AG.PRD.CREL.MT': 'Production céréalière (tonnes)',
  'AG.PRD.CROP.XD': 'Indice de production agricole (2014-2016 = 100)',
  'AG.PRD.FOOD.XD': 'Indice de production alimentaire (2014-2016 = 100)',
  'AG.PRD.LVSK.XD': 'Indice de production animale (2014-2016 = 100)',
  'AG.SRF.TOTL.K2': 'Superficie totale du pays (km²)',
  'AG.YLD.CREL.KG': 'Rendement céréalier (kg/ha)',
  'EG.ELC.ACCS.RU.ZS': "Accès à l'électricité en milieu rural (% de la pop. rurale)",
  'EN.AGR.EMPL': 'Population active en agriculture (effectif)',
  'EN.POP.EL5M.RU.ZS': 'Population rurale en zone sous 5 m (% du total)',
  'ER.H2O.FWAG.ZS': "Prélèvements d'eau douce — agriculture (% du total)",
  'NV.AGR.TOTL.CD': 'Valeur ajoutée agriculture, sylviculture et pêche (USD)',
  'NV.AGR.TOTL.ZS': 'Valeur ajoutée agricole (% du PIB)',
  'SL.AGR.EMPL.FE.ZS': "Emploi agricole féminin (% de l'emploi féminin)",
  'SL.AGR.EMPL.MA.ZS': "Emploi agricole masculin (% de l'emploi masculin)",
  'SL.AGR.EMPL.ZS': "Emploi dans l'agriculture (% de l'emploi total)",
  'SP.RUR.TOTL': 'Population rurale',
  'SP.RUR.TOTL.ZG': 'Croissance de la population rurale (%/an)',
  'SP.RUR.TOTL.ZS': 'Population rurale (% de la population)',
  'TM.VAL.AGRI.ZS.UN': 'Importations de matières agricoles (% des importations)',
  'TX.VAL.AGRI.ZS.UN': 'Exportations de matières agricoles (% des exportations)',
};

const CATEGORY_LABELS_FR: Record<string, string> = {
  'Land & resources': 'Foncier & ressources',
  'Agricultural production': 'Production agricole',
  'Inputs & fertilization': 'Intrants & fertilisation',
  'Agricultural employment': 'Emploi agricole',
  'Rural population': 'Population rurale',
  'Agricultural economy': 'Économie agricole',
  'Agricultural trade': 'Commerce agricole',
  'Water & environment': 'Eau & environnement',
  'Rural infrastructure': 'Infrastructures rurales',
  'Other indicators': 'Autres indicateurs',
};

const TREND_FR = { up: 'à la hausse', down: 'à la baisse', stable: 'stable' } as const;

export function getRuralIndicatorLabel(code: string, fallback = ''): string {
  return INDICATOR_LABELS_FR[code] ?? fallback;
}

export function getRuralCategoryLabel(category: string): string {
  return CATEGORY_LABELS_FR[category] ?? category;
}

export function buildRuralHighlight(ind: {
  code: string;
  name: string;
  latest: { year: number };
  latest_formatted: string;
  trend: 'up' | 'down' | 'stable';
}): string {
  const name = getRuralIndicatorLabel(ind.code, ind.name);
  const trend = TREND_FR[ind.trend] ?? TREND_FR.stable;
  return `${name} : ${ind.latest_formatted} (${ind.latest.year}, tendance ${trend} sur 5 ans).`;
}
