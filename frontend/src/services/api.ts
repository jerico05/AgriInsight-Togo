import axios, { AxiosError } from 'axios';
import {
  buildRuralHighlight,
  getRuralCategoryLabel,
  getRuralIndicatorLabel,
} from '../utils/ruralIndicatorLabels';
import { cachedFetch } from './apiCache';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const ax = error as AxiosError<{ detail?: string }>;
    if (ax.code === 'ECONNABORTED') return 'Délai dépassé — le serveur met trop de temps à répondre.';
    if (!ax.response) return 'Impossible de joindre le backend. Démarrez-le sur le port 8000.';
    if (ax.response.status === 404) {
      return 'Ressource introuvable (404). Redémarrez le backend : cd backend && npm run dev';
    }
    return ax.response.data?.detail?.toString() || ax.message;
  }
  return error instanceof Error ? error.message : 'Erreur inconnue';
}

export interface Kpis {
  total_exploitations: number;
  grandes_exploitations: number;
  petites_exploitations: number;
  plantations: number;
  zaap_count: number;
  zaap_area_ha: number;
  cooperatives: number;
  marches: number;
  pepinieres: number;
  exploitation_split: { grandes: number; petites: number; plantations: number };
}

export interface DensityData {
  by_region: Record<string, { grandes: number; petites: number; plantations: number; total: number }>;
  top_prefectures: Record<string, number>;
  exploitation_split: { grandes: number; petites: number; plantations: number };
}

export interface LayerAnalysis {
  layer: string;
  label: string;
  description: string;
  color: string;
  total: number;
  sample_count: number;
  by_region: Record<string, number>;
  top_prefectures: Record<string, number>;
  geometry_types: Record<string, number>;
  region_filter?: string | null;
}

export interface ZaapData {
  total: number;
  area_ha: number;
  national_target: number;
  target_label: string;
  progress_pct: number;
  by_region: Record<string, number>;
}

export interface AccessibilityData {
  avg_distance_marche_km: number;
  avg_distance_coop_km: number;
  avg_distance_pepiniere_km: number;
  pct_within_5km_marche: number;
  sample_size: number;
}

export interface CooperativesData {
  by_region: Record<string, number>;
  ratios_per_1000_exploitations: Record<string, number>;
  services_by_region: Record<string, { marches: number; cooperatives: number; pepinieres: number }>;
  ml_clusters?: { region: string; cluster: number; stats: Record<string, number> }[];
}

export const checkHealth = () =>
  cachedFetch('health', () => api.get<{ status: string }>('/api/health').then((r) => r.data), 30_000);

export const fetchKpis = () =>
  cachedFetch('kpis', () => api.get<Kpis>('/api/kpis').then((r) => r.data));
export const fetchDensity = () =>
  cachedFetch('density', () => api.get<DensityData>('/api/analysis/density').then((r) => r.data));
export const fetchZaap = () =>
  cachedFetch('zaap', () => api.get<ZaapData>('/api/analysis/zaap').then((r) => r.data));
export const fetchAccessibility = () =>
  cachedFetch('accessibility', () =>
    api.get<AccessibilityData>('/api/analysis/accessibility').then((r) => r.data),
  );
export const fetchCooperatives = () =>
  cachedFetch('cooperatives', () =>
    api.get<CooperativesData>('/api/analysis/cooperatives').then((r) => r.data),
  );

export interface RuralIndicator {
  code: string;
  name: string;
  category: string;
  unit: string;
  series: { year: number; value: number }[];
  latest: { year: number; value: number };
  latest_formatted: string;
  trend: 'up' | 'down' | 'stable';
  points: number;
  year_min: number;
  year_max: number;
}

export interface RuralDevelopmentData {
  source: string;
  country: string;
  indicator_count: number;
  observation_count: number;
  year_range: [number, number];
  categories: Record<string, number>;
  featured: RuralIndicator[];
  highlights: string[];
  indicators: RuralIndicator[];
}

function localizeRuralIndicator(ind: RuralIndicator): RuralIndicator {
  return {
    ...ind,
    name: getRuralIndicatorLabel(ind.code, ind.name),
    category: getRuralCategoryLabel(ind.category),
  };
}

function localizeRuralDevelopment(data: RuralDevelopmentData): RuralDevelopmentData {
  const indicators = data.indicators.map(localizeRuralIndicator);
  const featured = data.featured.map(localizeRuralIndicator);
  const categories = Object.fromEntries(
    Object.entries(data.categories).map(([k, v]) => [getRuralCategoryLabel(k), v]),
  );
  const highlights =
    featured.length > 0
      ? featured.map(buildRuralHighlight)
      : data.highlights.map((text) => {
          let out = text;
          for (const ind of indicators) {
            const en = data.indicators.find((i) => i.code === ind.code)?.name;
            if (en && en !== ind.name) out = out.replace(en, ind.name);
          }
          return out
            .replace(/tendance baisse/g, 'tendance à la baisse')
            .replace(/tendance hausse/g, 'tendance à la hausse');
        });

  return {
    ...data,
    source: data.source.includes('Rural Development')
      ? 'opendata.gouv.tg — Agriculture & Développement Rural'
      : data.source,
    indicators,
    featured,
    categories,
    highlights,
  };
}

export const fetchRuralDevelopment = () =>
  cachedFetch('rural-development', () =>
    api
      .get<RuralDevelopmentData>('/api/analysis/rural-development')
      .then((r) => localizeRuralDevelopment(r.data)),
  );
export const fetchLayerAnalysis = (name: string, region?: string) => {
  const key = `layer-analysis:${name}:${region ?? 'all'}`;
  return cachedFetch(key, () =>
    api
      .get<LayerAnalysis>(`/api/analysis/layer/${name}`, {
        params: region && region !== 'all' ? { region } : undefined,
      })
      .then((r) => r.data),
  );
};
export const fetchInsights = () =>
  cachedFetch('insights', () => api.get<{ insights: string[] }>('/api/insights').then((r) => r.data));
export const fetchLayer = (name: string, region?: string, limit = 2000) => {
  const key = `layer:${name}:${region ?? 'all'}:${limit}`;
  return cachedFetch(key, () =>
    api
      .get<GeoJSON.FeatureCollection>(`/api/layers/${name}`, { params: { region, limit } })
      .then((r) => r.data),
  );
};

export interface PriorityRegion {
  region: string;
  score: number;
  priority: string;
  rank: number;
  exploitations: number;
  marches: number;
  cooperatives: number;
  pepinieres: number;
  zaap: number;
  components: Record<string, number>;
}

export interface InfraRecommendation {
  region: string;
  score: number;
  label: string;
  reason: string;
  priority: string;
}

export interface AnalysisReportSection {
  title: string;
  bullets?: string[];
  paragraphs?: string[];
}

export interface AnalysisReport {
  title: string;
  generated_at: string;
  scope: string;
  executive_summary: string;
  sections: AnalysisReportSection[];
  markdown: string;
}

export const fetchNationalReport = () =>
  api.get<AnalysisReport>('/api/reports/national').then((r) => r.data);

export const fetchAccessibilityReport = () =>
  api.get<AnalysisReport>('/api/reports/accessibility').then((r) => r.data);

export const fetchRuralDevelopmentReport = () =>
  api.get<AnalysisReport>('/api/reports/rural-development').then((r) => r.data);

export const fetchLayerReport = (layer: string, region?: string) =>
  api
    .get<AnalysisReport>(`/api/reports/layer/${layer}`, {
      params: region && region !== 'all' ? { region } : undefined,
    })
    .then((r) => r.data);

export interface CriticalZone {
  region: string;
  score: number;
  priority: string;
  deficits: string[];
  summary: string;
}

export interface DecisionReport {
  title: string;
  generated_at: string | null;
  executive_summary: string;
  priority_regions: { region: string; score: number; priority: string; rank: number }[];
  recommendations: string[];
  infrastructure: {
    marches: InfraRecommendation[];
    cooperatives: InfraRecommendation[];
    pepinieres: InfraRecommendation[];
    zaap: InfraRecommendation[];
  };
  critical_zones: CriticalZone[];
  insights: string[];
}

export interface DecisionAnalysis {
  module: string;
  methodology: {
    formula: string;
    weights: { key: string; pct: number; label: string }[];
    priority_scale: { min: number; label: string }[];
  };
  national_context: Record<string, number | undefined>;
  priority_regions: PriorityRegion[];
  recommendations: DecisionReport['infrastructure'];
  critical_zones: CriticalZone[];
  insights: string[];
  report: Omit<DecisionReport, 'title' | 'generated_at'>;
}

export const fetchDecisionAnalysis = () =>
  cachedFetch('decision-analysis', () =>
    api.get<DecisionAnalysis>('/api/decision/analysis').then((r) => r.data),
  );

export const fetchDecisionReport = () =>
  api.get<AnalysisReport>('/api/reports/decision').then((r) => r.data);

/** Statistiques de secours calculées côté client à partir du GeoJSON */
export function statsFromGeojson(
  layerId: string,
  geojson: GeoJSON.FeatureCollection,
  color: string
): LayerAnalysis {
  const by_region: Record<string, number> = {};
  const by_prefecture: Record<string, number> = {};

  for (const f of geojson.features) {
    const p = f.properties ?? {};
    const r = String(p.region ?? p.region_nom_bdd ?? '').trim();
    const pref = String(p.prefecture ?? p.prefecture_nom_bdd ?? '').trim();
    if (r) by_region[r] = (by_region[r] ?? 0) + 1;
    if (pref) by_prefecture[pref] = (by_prefecture[pref] ?? 0) + 1;
  }

  const top_prefectures = Object.fromEntries(
    Object.entries(by_prefecture)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
  );

  return {
    layer: layerId,
    label: layerId,
    description: '',
    color,
    total: geojson.features.length,
    sample_count: geojson.features.length,
    by_region,
    top_prefectures,
    geometry_types: {},
  };
}

export default api;
