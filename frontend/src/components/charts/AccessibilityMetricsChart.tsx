import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartCard from './ChartCard';
import { CHART_COLORS, chartTooltipStyle } from '../../utils/chartTheme';

interface Props {
  avgMarche: number;
  avgCoop: number;
  avgPepiniere: number;
  pctWithin5km: number;
}

export default function AccessibilityMetricsChart({
  avgMarche,
  avgCoop,
  avgPepiniere,
  pctWithin5km,
}: Props) {
  const distances = [
    { name: 'Marché', km: avgMarche, color: CHART_COLORS.marches },
    { name: 'Coopérative', km: avgCoop, color: CHART_COLORS.cooperatives },
    { name: 'Pépinière', km: avgPepiniere, color: CHART_COLORS.pepinieres },
  ];
  const max = Math.max(...distances.map((d) => d.km), 1);

  return (
    <ChartCard
      title="Distances moyennes aux services"
      subtitle="Échantillon de 500 exploitations — distance haversine au plus proche service"
      footer={`${pctWithin5km} % des exploitations à moins de 5 km d'un marché`}
    >
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={distances} layout="vertical" margin={{ left: 8, right: 16 }}>
            <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" unit=" km" tick={{ fontSize: 11, fill: CHART_COLORS.axis }} />
            <YAxis type="category" dataKey="name" width={88} tick={{ fontSize: 11, fill: CHART_COLORS.axis }} />
            <Tooltip {...chartTooltipStyle()} formatter={(v) => [`${Number(v).toFixed(2)} km`, 'Distance']} />
            <Bar dataKey="km" name="Distance" radius={[0, 4, 4, 0]}>
              {distances.map((entry) => (
                <Cell key={entry.name} fill={entry.color} fillOpacity={0.35 + (entry.km / max) * 0.65} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
