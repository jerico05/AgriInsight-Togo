import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartCard from './charts/ChartCard';
import { CHART_COLORS, REGIONS_ORDER, chartTooltipStyle, formatNumber } from '../utils/chartTheme';

interface Props {
  data: Record<string, { marches: number; cooperatives: number; pepinieres: number }>;
}

export default function StackedBarChart({ data }: Props) {
  const chartData = REGIONS_ORDER.map((r) => ({
    region: r,
    marches: data[r]?.marches ?? 0,
    cooperatives: data[r]?.cooperatives ?? 0,
    pepinieres: data[r]?.pepinieres ?? 0,
  }));

  const totals = chartData.reduce(
    (acc, d) => ({
      marches: acc.marches + d.marches,
      cooperatives: acc.cooperatives + d.cooperatives,
      pepinieres: acc.pepinieres + d.pepinieres,
    }),
    { marches: 0, cooperatives: 0, pepinieres: 0 }
  );

  return (
    <ChartCard
      title="Distribution des services agricoles"
      subtitle="Empilement régional — marchés, coopératives, pépinières"
      footer={`Total national : ${formatNumber(totals.marches)} marchés · ${formatNumber(totals.cooperatives)} coopératives · ${formatNumber(totals.pepinieres)} pépinières`}
    >
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="region" tick={{ fontSize: 11, fill: CHART_COLORS.axis }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: CHART_COLORS.axis }} axisLine={false} tickLine={false} />
            <Tooltip {...chartTooltipStyle()} formatter={(v) => formatNumber(Number(v))} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="marches" name="Marchés" stackId="s" fill={CHART_COLORS.marches} />
            <Bar dataKey="cooperatives" name="Coopératives" stackId="s" fill={CHART_COLORS.cooperatives} />
            <Bar dataKey="pepinieres" name="Pépinières" stackId="s" fill={CHART_COLORS.pepinieres} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
