import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ChartCard from './ChartCard';
import { CHART_COLORS, chartTooltipStyle, formatNumber } from '../../utils/chartTheme';

interface Props {
  data: { name: string; total: number }[];
  title?: string;
  subtitle?: string;
  color?: string;
}

export default function TopPrefecturesChart({
  data,
  title = 'Top préfectures',
  subtitle = 'Concentration spatiale des exploitations (top 10)',
  color = CHART_COLORS.petites,
}: Props) {
  const max = Math.max(...data.map((d) => d.total), 1);

  return (
    <ChartCard title={title} subtitle={subtitle}>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 4, right: 16, top: 0, bottom: 0 }}>
            <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: CHART_COLORS.axis }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="name"
              width={72}
              tick={{ fontSize: 11, fill: CHART_COLORS.axis }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip {...chartTooltipStyle()} formatter={(v) => [formatNumber(Number(v)), 'Exploitations']} />
            <Bar dataKey="total" name="Exploitations" radius={[0, 4, 4, 0]}>
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={color}
                  fillOpacity={0.35 + (entry.total / max) * 0.65}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  );
}
