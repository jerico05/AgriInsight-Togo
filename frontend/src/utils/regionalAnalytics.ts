import { REGIONS, type TogoRegion } from '../config/datasets';

export interface RegionalMetric {
  region: TogoRegion;
  exploitations: number;
  cooperatives: number;
  marches: number;
  pepinieres: number;
  zaap: number;
  servicesTotal: number;
  compositeScore: number;
  rank: number;
  tier: 'élevé' | 'modéré' | 'faible';
}

export interface DensityByRegion {
  grandes: number;
  petites: number;
  plantations: number;
  total: number;
}

function normalize(values: number[]): number[] {
  const max = Math.max(...values, 1);
  return values.map((v) => v / max);
}

export function buildRegionalMetrics(
  density: Record<string, DensityByRegion>,
  services: Record<string, { marches: number; cooperatives: number; pepinieres: number }>,
  zaapByRegion: Record<string, number> = {}
): RegionalMetric[] {
  const exp = REGIONS.map((r) => density[r]?.total ?? 0);
  const coop = REGIONS.map((r) => services[r]?.cooperatives ?? 0);
  const mar = REGIONS.map((r) => services[r]?.marches ?? 0);
  const pep = REGIONS.map((r) => services[r]?.pepinieres ?? 0);

  const nExp = normalize(exp);
  const nCoop = normalize(coop);
  const nMar = normalize(mar);
  const nPep = normalize(pep);

  const metrics: RegionalMetric[] = REGIONS.map((region, i) => {
    const exploitations = exp[i];
    const cooperatives = coop[i];
    const marches = mar[i];
    const pepinieres = pep[i];
    const servicesTotal = cooperatives + marches + pepinieres;
    const compositeScore =
      nExp[i] * 0.4 + nCoop[i] * 0.25 + nMar[i] * 0.2 + nPep[i] * 0.15;

    return {
      region,
      exploitations,
      cooperatives,
      marches,
      pepinieres,
      zaap: zaapByRegion[region] ?? 0,
      servicesTotal,
      compositeScore,
      rank: 0,
      tier: 'faible' as const,
    };
  });

  const sorted = [...metrics].sort((a, b) => b.compositeScore - a.compositeScore);
  sorted.forEach((m, idx) => {
    const item = metrics.find((x) => x.region === m.region)!;
    item.rank = idx + 1;
    item.tier = idx < 2 ? 'élevé' : idx < 4 ? 'modéré' : 'faible';
  });

  return metrics;
}

export function topPrefectures(data: Record<string, number>, limit = 10) {
  return Object.entries(data)
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}
