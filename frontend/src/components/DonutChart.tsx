import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import ChartCard from './charts/ChartCard';
import { chartTooltipStyle, formatNumber, formatPercent } from '../utils/chartTheme';

interface Props {
  data: { name: string; value: number; color: string }[];
  title?: string;
  subtitle?: string;
}

export default function DonutChart({
  data,
  title = 'Répartition nationale',
  subtitle = 'Structure du tissu agricole togolais',
}: Props) {
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="relative h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={80}
              dataKey="value"
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              {...chartTooltipStyle()}
              formatter={(v, name) => {
                const n = Number(v);
                const pct = total > 0 ? (n / total) * 100 : 0;
                return [`${formatNumber(n)} (${formatPercent(pct)})`, String(name)];
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-gray-900">{formatNumber(total)}</span>
          <span className="text-[10px] uppercase tracking-wide text-gray-400">total</span>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
        {data.map((d) => {
          const pct = total > 0 ? (d.value / total) * 100 : 0;
          return (
            <div key={d.name} className="flex items-center justify-between rounded-md bg-gray-50 px-2 py-1.5 text-xs">
              <span className="flex items-center gap-1.5 text-gray-600">
                <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                {d.name}
              </span>
              <span className="font-semibold tabular-nums text-gray-800">{formatPercent(pct)}</span>
            </div>
          );
        })}
      </div>
    </ChartCard>
  );
}
