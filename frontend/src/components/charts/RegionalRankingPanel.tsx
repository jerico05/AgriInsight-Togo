import type { RegionalMetric } from '../../utils/regionalAnalytics';
import { intensityColor } from '../../utils/chartTheme';

interface Props {
  metrics: RegionalMetric[];
  layout?: 'vertical' | 'horizontal';
}

export default function RegionalRankingPanel({ metrics, layout = 'vertical' }: Props) {
  const sorted = [...metrics].sort((a, b) => a.rank - b.rank);
  const isHorizontal = layout === 'horizontal';

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <h3 className="text-sm font-semibold text-gray-900">Classement régional</h3>
      <p className="mt-0.5 text-xs text-gray-500">
        Index composite : exploitations (40 %), coopératives (25 %), marchés (20 %), pépinières (15 %)
      </p>
      <ul
        className={
          isHorizontal
            ? 'mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5'
            : 'mt-4 flex flex-1 flex-col space-y-3'
        }
      >
        {sorted.map((m) => (
          <li key={m.region} className="rounded-lg border border-gray-100 bg-gray-50/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: intensityColor(m.compositeScore) }}
                >
                  {m.rank}
                </span>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{m.region}</p>
                  <p className="text-[11px] capitalize text-gray-500">Intensité {m.tier}</p>
                </div>
              </div>
              <span className="text-sm font-bold tabular-nums text-[#4B0082]">
                {(m.compositeScore * 100).toFixed(0)}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full"
                style={{ width: `${m.compositeScore * 100}%`, backgroundColor: intensityColor(m.compositeScore) }}
              />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1 text-[10px] text-gray-500">
              <span>Exp. {m.exploitations.toLocaleString('fr-FR')}</span>
              <span>Coop. {m.cooperatives.toLocaleString('fr-FR')}</span>
              <span>Marchés {m.marches.toLocaleString('fr-FR')}</span>
              <span>Pép. {m.pepinieres.toLocaleString('fr-FR')}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
