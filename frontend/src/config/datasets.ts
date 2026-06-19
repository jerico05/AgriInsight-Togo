/** Jeux de données et métadonnées pour l'application */

export interface DatasetConfig {
  id: string;
  layerId: string;
  label: string;
  description: string;
  color: string;
  path: string;
  isPolygon?: boolean;
}

export const TOGO_CENTER: [number, number] = [8.6195, 0.8248];
export const TOGO_ZOOM = 7;
export const TOGO_BOUNDS: [[number, number], [number, number]] = [
  [6.1, 0.05],
  [11.15, 1.95],
];

export const REGIONS = ['Maritime', 'Plateaux', 'Centrale', 'Kara', 'Savanes'] as const;
export type TogoRegion = (typeof REGIONS)[number];

/** Bornes [latMin, lngMin], [latMax, lngMax] pour zoom régional */
export const REGION_BOUNDS: Record<TogoRegion, [[number, number], [number, number]]> = {
  Maritime: [[6.0, 0.35], [7.15, 1.85]],
  Plateaux: [[6.85, 0.45], [8.05, 1.75]],
  Centrale: [[7.85, 0.55], [9.05, 1.65]],
  Kara: [[8.85, 0.35], [10.35, 1.75]],
  Savanes: [[9.85, 0.05], [11.1, 1.35]],
};

export const DATASETS: DatasetConfig[] = [
  {
    id: 'exploitations',
    layerId: 'petites_exploitations',
    label: 'Exploitations agricoles',
    description: 'Densité et répartition des exploitations (grandes, petites et plantations).',
    color: '#7B3FE4',
    path: '/analyses/exploitations',
  },
  {
    id: 'cooperatives',
    layerId: 'cooperatives',
    label: 'Coopératives',
    description: 'Réseau coopératif et organisation des producteurs.',
    color: '#EC4899',
    path: '/analyses/cooperatives',
  },
  {
    id: 'zaap',
    layerId: 'zaap_formes',
    label: 'ZAAP',
    description: 'Zones d\'Aménagement Agricole Planifiées et couverture territoriale.',
    color: '#F59E0B',
    path: '/analyses/zaap',
    isPolygon: true,
  },
  {
    id: 'marches',
    layerId: 'marches',
    label: 'Marchés',
    description: 'Accès à la commercialisation et points de vente agricoles.',
    color: '#EF4444',
    path: '/analyses/marches',
  },
  {
    id: 'pepinieres',
    layerId: 'pepinieres',
    label: 'Pépinières',
    description: 'Accès aux plants et intrants végétaux.',
    color: '#14B8A6',
    path: '/analyses/pepinieres',
  },
  {
    id: 'accessibilite',
    layerId: 'marches',
    label: 'Accessibilité',
    description: 'Distances aux services agricoles essentiels.',
    color: '#6366F1',
    path: '/analyses/accessibilite',
  },
  {
    id: 'agriculture_rurale',
    layerId: '',
    label: 'Agriculture & Développement Rural',
    description: 'Indicateurs nationaux contextuels : emploi, production, foncier, intrants.',
    color: '#059669',
    path: '/analyses/agriculture-rurale',
  },
];

export const EXPLOITATION_LAYERS = [
  { id: 'petites_exploitations', label: 'Petites', color: '#7B3FE4' },
  { id: 'grandes_exploitations', label: 'Grandes', color: '#3B82F6' },
  { id: 'plantations', label: 'Plantations', color: '#10B981' },
] as const;

export function getDatasetByPath(path: string) {
  return DATASETS.find((d) => d.path === path);
}
