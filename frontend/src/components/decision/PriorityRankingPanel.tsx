import type { PriorityRegion } from '../../services/api';
import { intensityColor } from '../../utils/chartTheme';

const PRIORITY_STYLES: Record<string, string> = {
  'Très élevée': 'bg-red-100 text-red-700',
  Élevée: 'bg-orange-100 text-orange-700',
  Moyenne: 'bg-amber-100 text-amber-700',
  Faible: 'bg-gray-100 text-gray-600',
};

interface Props {
  regions: PriorityRegion[];
  weightsLabel?: string;
}

export default function PriorityRankingPanel({ regions, weightsLabel }: Props) {
  const sorted = [...regions].sort((a, b) => a.rank - b.rank);
  const subtitle =
    weightsLabel ??
    '40 % densité · 25 % marchés · 15 % coopératives · 10 % ZAAP · 10 % développement rural';

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <h3 className="text-sm font-semibold text-gray-900">Scores de priorité territoriale</h3>
      <p className="mt-0.5 text-xs text-gray-500">{subtitle}</p>
      <ul className="mt-4 flex-1 space-y-3">
        {sorted.map((r) => (
          <li key={r.region} className="rounded-lg border border-gray-100 bg-gray-50/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: intensityColor(r.score / 100) }}
                >
                  {r.rank}
                </span>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{r.region}</p>
                  <span
                    className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      PRIORITY_STYLES[r.priority] ?? PRIORITY_STYLES.Faible
                    }`}
                  >
                    Priorité {r.priority.toLowerCase()}
                  </span>
                </div>
              </div>
              <span className="text-lg font-bold tabular-nums text-[#4B0082]">{r.score}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full"
                style={{ width: `${r.score}%`, backgroundColor: intensityColor(r.score / 100) }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
