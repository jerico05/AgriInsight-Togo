import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface TimeSeriesPoint {
  year: number;
  value: number;
}

interface Props {
  title: string;
  subtitle?: string;
  unit?: string;
  color?: string;
  data: TimeSeriesPoint[];
}

export default function IndicatorTimeSeriesChart({
  title,
  subtitle,
  unit = '',
  color = '#059669',
  data,
}: Props) {
  const formatter = (v: number) =>
    unit === '%' ? `${v.toFixed(1)} %` : v >= 1000 ? v.toLocaleString('fr-FR') : v.toFixed(2);

  return (
    <div className="rounded-lg bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>}
      <div className="mt-4 h-52">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => String(v)}
            />
            <Tooltip
              formatter={(value) => {
                const n = typeof value === 'number' ? value : Number(value);
                return [formatter(n), unit || 'Valeur'];
              }}
              labelFormatter={(label) => `Année ${label}`}
            />
            <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
