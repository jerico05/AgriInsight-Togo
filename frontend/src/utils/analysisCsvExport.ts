import { REGIONS } from '../config/datasets';
import type {
  AccessibilityData,
  CooperativesData,
  DensityData,
  LayerAnalysis,
  RuralDevelopmentData,
  ZaapData,
} from '../services/api';
import { type CsvSection } from './csvExport';

function metaSection(title: string, rows: (string | number)[][]): CsvSection {
  return {
    title: 'Informations',
    headers: ['Champ', 'Valeur'],
    rows: [
      ['Analyse', title],
      ['Date export', new Date().toISOString().slice(0, 10)],
      ...rows,
    ],
  };
}

function featureLatLng(feature: GeoJSON.Feature): { lat: string; lng: string } {
  const geom = feature.geometry;
  if (!geom) return { lat: '', lng: '' };

  const pick = (coords: number[]): { lat: string; lng: string } => ({
    lat: String(coords[1]),
    lng: String(coords[0]),
  });

  if (geom.type === 'Point') return pick(geom.coordinates as number[]);
  if (geom.type === 'MultiPoint' && geom.coordinates[0]) return pick(geom.coordinates[0] as number[]);
  if (geom.type === 'Polygon' && geom.coordinates[0]?.[0]) return pick(geom.coordinates[0][0] as number[]);
  if (geom.type === 'MultiPolygon' && geom.coordinates[0]?.[0]?.[0]) {
    return pick(geom.coordinates[0][0][0] as number[]);
  }
  return { lat: '', lng: '' };
}

function geoFeaturesSection(geojson: GeoJSON.FeatureCollection | null): CsvSection | null {
  if (!geojson?.features.length) return null;

  return {
    title: 'Entités géolocalisées',
    headers: ['Région', 'Préfecture', 'Commune', 'Latitude', 'Longitude'],
    rows: geojson.features.map((f) => {
      const p = f.properties ?? {};
      const { lat, lng } = featureLatLng(f);
      return [
        String(p.region ?? p.region_nom_bdd ?? ''),
        String(p.prefecture ?? p.prefecture_nom_bdd ?? ''),
        String(p.commune ?? p.commune_nom_bdd ?? ''),
        lat,
        lng,
      ];
    }),
  };
}

export function buildLayerAnalysisCsvSections(
  title: string,
  layerId: string,
  region: string,
  analysis: LayerAnalysis,
  geojson: GeoJSON.FeatureCollection | null,
  extraSections: CsvSection[] = [],
): CsvSection[] {
  const sections: CsvSection[] = [
    metaSection(title, [
      ['Couche', layerId],
      ['Filtre région', region === 'all' ? 'Toutes' : region],
      ['Total recensé', analysis.total],
      ['Échantillon analyse', analysis.sample_count],
    ]),
    {
      title: 'Répartition par région',
      headers: ['Région', 'Total'],
      rows: REGIONS.map((r) => [r, analysis.by_region[r] ?? 0]).filter(([, total]) => Number(total) > 0),
    },
    {
      title: 'Top préfectures',
      headers: ['Préfecture', 'Total'],
      rows: Object.entries(analysis.top_prefectures).map(([pref, total]) => [pref, total]),
    },
  ];

  const geo = geoFeaturesSection(geojson);
  if (geo) sections.push(geo);
  return [...sections, ...extraSections];
}

export function buildDensityCsvSection(density: DensityData['by_region']): CsvSection {
  return {
    title: 'Composition des exploitations par région',
    headers: ['Région', 'Petites', 'Plantations', 'Grandes', 'Total'],
    rows: REGIONS.map((r) => {
      const row = density[r] ?? { petites: 0, plantations: 0, grandes: 0, total: 0 };
      return [r, row.petites, row.plantations, row.grandes, row.total];
    }),
  };
}

export function buildCooperativesCsvSections(data: CooperativesData): CsvSection[] {
  return [
    {
      title: 'Coopératives par région',
      headers: ['Région', 'Coopératives'],
      rows: REGIONS.map((r) => [r, data.by_region[r] ?? 0]),
    },
    {
      title: 'Ratio coopératives / 1000 exploitations',
      headers: ['Région', 'Ratio'],
      rows: REGIONS.map((r) => [r, data.ratios_per_1000_exploitations[r] ?? 0]),
    },
    {
      title: 'Services agricoles par région',
      headers: ['Région', 'Marchés', 'Coopératives', 'Pépinières'],
      rows: REGIONS.map((r) => {
        const s = data.services_by_region[r] ?? { marches: 0, cooperatives: 0, pepinieres: 0 };
        return [r, s.marches, s.cooperatives, s.pepinieres];
      }),
    },
  ];
}

export function buildZaapCsvSections(zaap: ZaapData): CsvSection[] {
  return [
    {
      title: 'Synthèse ZAAP',
      headers: ['Indicateur', 'Valeur'],
      rows: [
        ['Zones recensées', zaap.total],
        ['Superficie (ha)', zaap.area_ha],
        ['Objectif national', zaap.national_target],
        ['Progression (%)', zaap.progress_pct],
        ['Libellé objectif', zaap.target_label],
      ],
    },
    {
      title: 'ZAAP par région',
      headers: ['Région', 'Zones'],
      rows: Object.entries(zaap.by_region).map(([region, total]) => [region, total]),
    },
  ];
}

export function buildAccessibilityCsvSections(
  access: AccessibilityData,
  services: CooperativesData['services_by_region'],
): CsvSection[] {
  return [
    metaSection('Accessibilité aux services', [
      ['Échantillon (exploitations)', access.sample_size],
    ]),
    {
      title: 'Indicateurs nationaux',
      headers: ['Indicateur', 'Valeur', 'Unité'],
      rows: [
        ['Distance moyenne marché', access.avg_distance_marche_km, 'km'],
        ['Distance moyenne coopérative', access.avg_distance_coop_km, 'km'],
        ['Distance moyenne pépinière', access.avg_distance_pepiniere_km, 'km'],
        ['Part à moins de 5 km d\'un marché', access.pct_within_5km_marche, '%'],
      ],
    },
    {
      title: 'Services agricoles par région',
      headers: ['Région', 'Marchés', 'Coopératives', 'Pépinières'],
      rows: REGIONS.map((r) => {
        const s = services[r] ?? { marches: 0, cooperatives: 0, pepinieres: 0 };
        return [r, s.marches, s.cooperatives, s.pepinieres];
      }),
    },
  ];
}

export function buildRuralDevelopmentCsvSections(
  data: RuralDevelopmentData,
  indicators: RuralDevelopmentData['indicators'],
  categoryFilter: string,
): CsvSection[] {
  const sections: CsvSection[] = [
    metaSection('Agriculture & Développement Rural', [
      ['Pays', data.country],
      ['Indicateurs exportés', indicators.length],
      ['Filtre catégorie', categoryFilter === 'all' ? 'Toutes' : categoryFilter],
      ['Période', `${data.year_range[0]}–${data.year_range[1]}`],
    ]),
    {
      title: 'Catalogue des indicateurs',
      headers: [
        'Code',
        'Indicateur',
        'Catégorie',
        'Unité',
        'Dernière année',
        'Dernière valeur',
        'Tendance',
      ],
      rows: indicators.map((ind) => [
        ind.code,
        ind.name,
        ind.category,
        ind.unit,
        ind.latest.year,
        ind.latest.value,
        ind.trend,
      ]),
    },
  ];

  const seriesRows: (string | number)[][] = [];
  for (const ind of indicators) {
    for (const point of ind.series) {
      seriesRows.push([ind.code, ind.name, point.year, point.value]);
    }
  }

  if (seriesRows.length > 0) {
    sections.push({
      title: 'Séries temporelles',
      headers: ['Code', 'Indicateur', 'Année', 'Valeur'],
      rows: seriesRows,
    });
  }

  return sections;
}
