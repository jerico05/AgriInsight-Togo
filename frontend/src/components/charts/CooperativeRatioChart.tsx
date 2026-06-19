import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartCard from './ChartCard';
import { CHART_COLORS, chartTooltipStyle } from '../../utils/chartTheme';

interface Props {
  ratios: Record<string, number>;
}

export default function CooperativeRatioChart({ ratios }: Props) {
  const data = Object.entries(ratios)
    .map(([region, ratio]) => ({ region, ratio }))
    .sort((a, b) => b.ratio - a.ratio);
  const max = Math.max(...data.map((d) => d.ratio), 1);

  return (
    <ChartCard
      title="Ratio coopératives / 1 000 exploitations"
      subtitle="Mesure d'organisation des producteurs par région — tri décroissant"
      footer="Ratio = (coopératives / exploitations) × 1 000"
    >
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="region" tick={{ fontSize: 11, fill: CHART_COLORS.axis }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: CHART_COLORS.axis }} axisLine={false} tickLine={false} />
            <Tooltip {...chartTooltipStyle()} formatter={(v) => [Number(v).toFixed(2), 'Ratio']} />
            <Bar dataKey="ratio" name="Ratio" radius={[4, 4, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.region} fill={CHART_COLORS.cooperatives} fillOpacity={0.4 + (entry.ratio / max) * 0.6} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
