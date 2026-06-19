import type { LucideIcon } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';

interface KpiCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: LucideIcon;
  color: string;
  sparkData?: { v: number }[];
}

export default function KpiCard({ title, value, change, icon: Icon, color, sparkData }: KpiCardProps) {
  const positive = (change ?? 0) >= 0;

  return (
    <div className="rounded-lg bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-2xl font-bold tracking-tight text-gray-800">
            {typeof value === 'number' ? value.toLocaleString('fr-FR') : value}
          </p>
          {change !== undefined && (
            <span
              className={`mt-1 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${
                positive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
              }`}
            >
              {positive ? '+' : ''}
              {change}%
            </span>
          )}
          <p className="mt-2 text-sm text-gray-500">{title}</p>
        </div>
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-sm"
          style={{ backgroundColor: color }}
        >
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>
      </div>
      {sparkData && sparkData.length > 0 && (
        <div className="mt-4 h-10 border-t border-gray-100 pt-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkData}>
              <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
