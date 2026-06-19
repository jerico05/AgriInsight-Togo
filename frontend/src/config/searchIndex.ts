import { DATASETS, REGIONS } from './datasets';

export type SearchCategory = 'page' | 'analyse' | 'region' | 'ia';

export interface SearchItem {
  id: string;
  label: string;
  subtitle: string;
  path: string;
  keywords: string[];
  category: SearchCategory;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

export const SEARCH_INDEX: SearchItem[] = [
  {
    id: 'dashboard',
    label: "Vue d'ensemble",
    subtitle: 'Tableau de bord et KPIs nationaux',
    path: '/',
    keywords: ['dashboard', 'accueil', 'kpi', 'vue', 'ensemble', 'togolais'],
    category: 'page',
  },
  {
    id: 'ia-decision',
    label: 'Aide à la décision',
    subtitle: 'Priorités territoriales et recommandations IA',
    path: '/ia',
    keywords: ['ia', 'décision', 'priorité', 'recommandation', 'investissement', 'rapport'],
    category: 'ia',
  },
  ...DATASETS.map((d) => ({
    id: d.id,
    label: d.label,
    subtitle: d.description,
    path: d.path,
    keywords: [d.id, d.label, d.description, d.layerId, 'analyse', 'carte'],
    category: 'analyse' as const,
  })),
  ...REGIONS.flatMap((region) =>
    DATASETS.map((d) => ({
      id: `region-${region}-${d.id}`,
      label: `${d.label} — ${region}`,
      subtitle: `Filtrer par région ${region}`,
      path: `${d.path}?region=${encodeURIComponent(region)}`,
      keywords: [region, d.label, d.id, 'région', 'prefecture'],
      category: 'region' as const,
    }))
  ),
];

export function searchIndex(query: string, limit = 8): SearchItem[] {
  const q = normalize(query.trim());
  if (!q) return [];

  const scored = SEARCH_INDEX.map((item) => {
    const label = normalize(item.label);
    const subtitle = normalize(item.subtitle);
    const keywords = item.keywords.map(normalize);
    let score = 0;

    if (label === q) score += 100;
    else if (label.startsWith(q)) score += 60;
    else if (label.includes(q)) score += 40;

    if (subtitle.includes(q)) score += 20;
    if (keywords.some((k) => k === q)) score += 50;
    else if (keywords.some((k) => k.startsWith(q))) score += 30;
    else if (keywords.some((k) => k.includes(q))) score += 15;

    return { item, score };
  })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ item }) => item);
}

export const CATEGORY_LABELS: Record<SearchCategory, string> = {
  page: 'Navigation',
  analyse: 'Analyse',
  region: 'Région',
  ia: 'Intelligence IA',
};
