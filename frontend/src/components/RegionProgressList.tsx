import ChartCard from './charts/ChartCard';
import { formatNumber, formatPercent } from '../utils/chartTheme';

interface Props {
  data: { region: string; total: number }[];
  title?: string;
  subtitle?: string;
  color?: string;
}

export default function RegionProgressList({
  data,
  title = 'Distribution régionale',
  subtitle = 'Tri décroissant · barres normalisées sur le maximum régional',
  color = '#7B3FE4',
}: Props) {
  const sorted = [...data].sort((a, b) => b.total - a.total);
  const max = sorted[0]?.total ?? 1;
  const national = sorted.reduce((s, d) => s + d.total, 0);

  return (
    <ChartCard title={title} subtitle={subtitle} footer={national > 0 ? `Total : ${formatNumber(national)}` : undefined}>
      <ul className="space-y-3">
        {sorted.map((item) => {
          const pctMax = (item.total / max) * 100;
          const pctNational = national > 0 ? (item.total / national) * 100 : 0;
          return (
            <li key={item.region}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-gray-800">{item.region}</span>
                <span className="tabular-nums text-gray-600">
                  {formatNumber(item.total)}{' '}
                  <span className="text-xs text-gray-400">({formatPercent(pctNational, 0)})</span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pctMax}%`, backgroundColor: color, opacity: 0.35 + (pctMax / 100) * 0.65 }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </ChartCard>
  );
}
