import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import ChartCard from './ChartCard';
import type { RegionalMetric } from '../../utils/regionalAnalytics';
import { chartTooltipStyle } from '../../utils/chartTheme';

interface Props {
  metrics: RegionalMetric[];
}

export default function RegionalRadarChart({ metrics }: Props) {
  const maxExp = Math.max(...metrics.map((m) => m.exploitations), 1);
  const maxCoop = Math.max(...metrics.map((m) => m.cooperatives), 1);
  const maxMar = Math.max(...metrics.map((m) => m.marches), 1);
  const maxPep = Math.max(...metrics.map((m) => m.pepinieres), 1);

  const chartData = metrics.map((m) => ({
    region: m.region,
    Exploitations: Math.round((m.exploitations / maxExp) * 100),
    Coopératives: Math.round((m.cooperatives / maxCoop) * 100),
    Marchés: Math.round((m.marches / maxMar) * 100),
    Pépinières: Math.round((m.pepinieres / maxPep) * 100),
  }));

  return (
    <ChartCard
      title="Profil multivarié par région"
      subtitle="Scores normalisés (0–100) — comparaison relative des dimensions clés"
      footer="Normalisation min-max par indicateur sur les 5 régions"
    >
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="70%">
            <PolarGrid stroke="#e5e7eb" />
            <PolarAngleAxis dataKey="region" tick={{ fontSize: 11, fill: '#64748b' }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
            <Tooltip {...chartTooltipStyle()} />
            <Radar name="Exploitations" dataKey="Exploitations" stroke="#7B3FE4" fill="#7B3FE4" fillOpacity={0.15} />
            <Radar name="Coopératives" dataKey="Coopératives" stroke="#EC4899" fill="#EC4899" fillOpacity={0.1} />
            <Radar name="Marchés" dataKey="Marchés" stroke="#EF4444" fill="#EF4444" fillOpacity={0.08} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
