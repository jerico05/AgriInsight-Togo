import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Sprout, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { Link } from 'react-router-dom';
import InsightCard from '../../components/InsightCard';
import ExportCsvButton from '../../components/export/ExportCsvButton';
import ReportPanel from '../../components/reports/ReportPanel';
import IndicatorTimeSeriesChart from '../../components/IndicatorTimeSeriesChart';
import { fetchRuralDevelopment, fetchRuralDevelopmentReport, getApiErrorMessage, type RuralDevelopmentData } from '../../services/api';
import { buildRuralDevelopmentCsvSections } from '../../utils/analysisCsvExport';

const TREND_META = {
  up: { label: 'Hausse', icon: TrendingUp, className: 'text-emerald-600 bg-emerald-50' },
  down: { label: 'Baisse', icon: TrendingDown, className: 'text-red-600 bg-red-50' },
  stable: { label: 'Stable', icon: Minus, className: 'text-gray-600 bg-gray-100' },
} as const;

export default function RuralDevelopmentPage() {
  const [data, setData] = useState<RuralDevelopmentData | null>(null);
  const [category, setCategory] = useState('all');
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRuralDevelopment()
      .then((d) => {
        setData(d);
        setSelectedCode(d.featured[0]?.code ?? d.indicators[0]?.code ?? null);
        setError(null);
      })
      .catch((e) => setError(getApiErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    if (!data) return [];
    return Object.keys(data.categories).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    if (category === 'all') return data.indicators;
    return data.indicators.filter((i) => i.category === category);
  }, [data, category]);

  const visibleFeatured = useMemo(() => {
    if (!data) return [];
    const fromFeatured =
      category === 'all' ? data.featured : data.featured.filter((i) => i.category === category);
    if (fromFeatured.length > 0) return fromFeatured;
    return filtered.slice(0, 4);
  }, [data, category, filtered]);

  const filteredHighlights = useMemo(() => {
    if (!data) return [];
    if (category === 'all') return data.highlights;
    return visibleFeatured.map(
      (ind) => `${ind.name} : ${ind.latest_formatted} (${ind.latest.year}).`
    );
  }, [data, category, visibleFeatured]);

  useEffect(() => {
    if (!data || category === 'all') return;
    setSelectedCode((prev) => {
      if (prev && filtered.some((i) => i.code === prev)) return prev;
      return filtered[0]?.code ?? null;
    });
  }, [category, data, filtered]);

  const selected =
    filtered.find((i) => i.code === selectedCode) ??
    data?.indicators.find((i) => i.code === selectedCode) ??
    filtered[0] ??
    data?.featured[0];

  const handleCategoryChange = (value: string) => {
    setCategory(value);
  };

  const csvSections = useMemo(() => {
    if (!data) return [];
    return buildRuralDevelopmentCsvSections(data, filtered, category);
  }, [data, filtered, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Link
            to="/"
            className="mt-1 flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:border-emerald-500 hover:text-emerald-600"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          </Link>
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Sprout className="h-5 w-5" strokeWidth={2} />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-800">
                Agriculture &amp; Développement Rural
              </h1>
            </div>
            <p className="max-w-2xl text-sm text-gray-500">
              Indicateurs nationaux contextuels (séries temporelles) — complément aux analyses géolocalisées.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportCsvButton
            filename="agriculture-rurale"
            sections={csvSections}
            disabled={loading || !data || filtered.length === 0}
          />
          <select
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-emerald-500"
          >
            <option value="all">Toutes les catégories ({data?.indicator_count ?? 0})</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c} ({data?.categories[c] ?? 0})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <p className="text-sm text-gray-500">Chargement des indicateurs…</p>}

      {error && !loading && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Indicateurs</p>
              <p className="mt-1 text-2xl font-bold text-gray-800">
                {category === 'all' ? data.indicator_count : filtered.length}
              </p>
            </div>
            <div className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Observations</p>
              <p className="mt-1 text-2xl font-bold text-gray-800">{data.observation_count.toLocaleString('fr-FR')}</p>
            </div>
            <div className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Période</p>
              <p className="mt-1 text-2xl font-bold text-gray-800">
                {data.year_range[0]}–{data.year_range[1]}
              </p>
            </div>
            <div className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Catégories</p>
              <p className="mt-1 text-2xl font-bold text-gray-800">{categories.length}</p>
            </div>
          </div>

          {visibleFeatured.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {visibleFeatured.map((ind) => {
              const trend = TREND_META[ind.trend as keyof typeof TREND_META] ?? TREND_META.stable;
              const Icon = trend.icon;
              return (
                <button
                  key={ind.code}
                  type="button"
                  onClick={() => setSelectedCode(ind.code)}
                  className={`rounded-lg border p-4 text-left transition ${
                    selectedCode === ind.code
                      ? 'border-emerald-400 bg-emerald-50/50 shadow-sm'
                      : 'border-gray-200 bg-white hover:border-emerald-200'
                  }`}
                >
                  <p className="text-xs font-medium text-gray-500">{ind.category}</p>
                  <p className="mt-1 line-clamp-2 text-sm font-semibold text-gray-800">{ind.name}</p>
                  <p className="mt-2 text-xl font-bold text-emerald-700">{ind.latest_formatted}</p>
                  <p className="text-xs text-gray-400">{ind.latest.year}</p>
                  <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${trend.className}`}>
                    <Icon className="h-3 w-3" strokeWidth={2} />
                    {trend.label}
                  </span>
                </button>
              );
            })}
          </div>
          )}

          {selected && (
            <IndicatorTimeSeriesChart
              title={selected.name}
              subtitle={`${selected.category} · code ${selected.code}`}
              unit={selected.unit}
              color="#059669"
              data={selected.series}
            />
          )}

          <div className="rounded-lg bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
            <h3 className="mb-3 text-sm font-semibold text-gray-800">
              Catalogue des indicateurs
              {category !== 'all' && (
                <span className="ml-2 font-normal text-gray-500">— {category}</span>
              )}
            </h3>
            <div className="max-h-80 overflow-y-auto scrollbar-modern">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">Aucun indicateur dans cette catégorie.</p>
              ) : (
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-white text-xs uppercase text-gray-400">
                  <tr>
                    <th className="pb-2 pr-3">Indicateur</th>
                    <th className="pb-2 pr-3">Catégorie</th>
                    <th className="pb-2 pr-3">Dernière valeur</th>
                    <th className="pb-2">Année</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((ind) => (
                    <tr
                      key={ind.code}
                      className={`cursor-pointer border-t border-gray-100 hover:bg-gray-50 ${
                        selectedCode === ind.code ? 'bg-emerald-50/60' : ''
                      }`}
                      onClick={() => setSelectedCode(ind.code)}
                    >
                      <td className="py-2 pr-3 font-medium text-gray-800">{ind.name}</td>
                      <td className="py-2 pr-3 text-gray-500">{ind.category}</td>
                      <td className="py-2 pr-3 text-emerald-700">{ind.latest_formatted}</td>
                      <td className="py-2 text-gray-500">{ind.latest.year}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              )}
            </div>
          </div>

          <InsightCard
            insights={filteredHighlights}
            title={
              category === 'all'
                ? 'Synthèse des indicateurs — AgriInsight'
                : `Synthèse — ${category}`
            }
          />

          <ReportPanel
            title="Rapport — Agriculture & Développement Rural"
            description="Synthèse des indicateurs nationaux et tendances clés"
            filename="rapport-agriculture-rurale"
            fetchReport={fetchRuralDevelopmentReport}
          />
        </>
      )}
    </div>
  );
}
