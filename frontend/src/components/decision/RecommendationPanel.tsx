import type { InfraRecommendation } from '../../services/api';
import { CHART_COLORS } from '../../utils/chartTheme';

const COLORS: Record<string, string> = {
  marches: CHART_COLORS.marches,
  cooperatives: CHART_COLORS.cooperatives,
  pepinieres: CHART_COLORS.pepinieres,
  zaap: CHART_COLORS.zaap,
};

interface Props {
  title: string;
  subtitle: string;
  kind: keyof typeof COLORS;
  items: InfraRecommendation[];
}

export default function RecommendationPanel({ title, subtitle, kind, items }: Props) {
  const color = COLORS[kind];

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>
      <ul className="mt-4 space-y-3">
        {items.map((item, i) => (
          <li
            key={item.region}
            className="rounded-lg border border-gray-100 bg-gray-50/60 p-3"
            style={{ borderLeftWidth: 3, borderLeftColor: color }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  {i + 1}. {item.region}
                </p>
                <p className="mt-0.5 text-[11px] font-medium" style={{ color }}>
                  {item.label}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-xs font-bold tabular-nums text-gray-700 shadow-sm">
                {item.score}/100
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-gray-600">{item.reason}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
