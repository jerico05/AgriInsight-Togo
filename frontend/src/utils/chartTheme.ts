export const CHART_COLORS = {
  petites: '#7B3FE4',
  plantations: '#10B981',
  grandes: '#3B82F6',
  marches: '#EF4444',
  cooperatives: '#EC4899',
  pepinieres: '#14B8A6',
  zaap: '#F59E0B',
  accent: '#4B0082',
  grid: '#eef0f4',
  axis: '#94a3b8',
} as const;

export const REGIONS_ORDER = ['Maritime', 'Plateaux', 'Centrale', 'Kara', 'Savanes'] as const;

export function formatNumber(v: number): string {
  return v.toLocaleString('fr-FR');
}

export function formatPercent(v: number, digits = 1): string {
  return `${v.toFixed(digits)} %`;
}

export function chartTooltipStyle() {
  return {
    contentStyle: {
      borderRadius: 8,
      border: '1px solid #e5e7eb',
      fontSize: 12,
      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    },
  };
}

export function intensityColor(score: number): string {
  if (score >= 0.75) return '#7B3FE4';
  if (score >= 0.5) return '#a78bfa';
  if (score >= 0.25) return '#c4b5fd';
  return '#ddd6fe';
}
