import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Building2, Handshake, MapPin, Sprout } from 'lucide-react';
import ExploitationCompositionChart from '../components/charts/ExploitationCompositionChart';
import RegionalRankingPanel from '../components/charts/RegionalRankingPanel';
import RegionalRadarChart from '../components/charts/RegionalRadarChart';
import TopPrefecturesChart from '../components/charts/TopPrefecturesChart';
import DonutChart from '../components/DonutChart';
import InsightCard from '../components/InsightCard';
import KpiCard from '../components/KpiCard';
import RegionalIntensityMap from '../components/map/RegionalIntensityMap';
import StackedBarChart from '../components/StackedBarChart';
import PageLoader from '../components/ui/PageLoader';
import { DATASETS } from '../config/datasets';
import {
  fetchCooperatives,
  fetchDensity,
  fetchInsights,
  fetchKpis,
  fetchNationalReport,
  fetchZaap,
  getApiErrorMessage,
  type DensityData,
  type Kpis,
} from '../services/api';
import ReportPanel from '../components/reports/ReportPanel';
import { buildRegionalMetrics, topPrefectures } from '../utils/regionalAnalytics';

export default function Dashboard() {
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [density, setDensity] = useState<DensityData['by_region']>({});
  const [prefectures, setPrefectures] = useState<Record<string, number>>({});
  const [services, setServices] = useState<Record<string, { marches: number; cooperatives: number; pepinieres: number }>>({});
  const [zaapByRegion, setZaapByRegion] = useState<Record<string, number>>({});
  const [insights, setInsights] = useState<string[]>([]);
  const [compositionMode, setCompositionMode] = useState<'absolute' | 'percent'>('absolute');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    Promise.all([fetchKpis(), fetchDensity(), fetchCooperatives(), fetchZaap(), fetchInsights()])
      .then(([k, d, c, z, ins]) => {
        setKpis(k);
        setDensity(d.by_region);
        setPrefectures(d.top_prefectures ?? {});
        setServices(c.services_by_region ?? {});
        setZaapByRegion(z.by_region ?? {});
        setInsights(ins.insights);
      })
      .catch((e) => setError(getApiErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const regionalMetrics = useMemo(
    () => buildRegionalMetrics(density, services, zaapByRegion),
    [density, services, zaapByRegion]
  );

  const highZones = regionalMetrics.filter((m) => m.tier === 'élevé');

  if (loading) {
    return (
      <div className="space-y-6">
        <PageLoader label="Chargement du tableau de bord…" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2} />
          {error}
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Tableau de bord analytique</h1>
        <p className="mt-1 max-w-3xl text-sm text-gray-500">
          Vue data scientist du secteur agricole togolais — intensité régionale, distributions et concentrations spatiales.
          Sources : opendata.gouv.tg.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Exploitations recensées" value={kpis?.total_exploitations ?? '—'} icon={Sprout} color="#7B3FE4" />
        <KpiCard title="ZAAP (zones)" value={kpis?.zaap_count ?? '—'} icon={MapPin} color="#F59E0B" />
        <KpiCard title="Coopératives" value={kpis?.cooperatives ?? '—'} icon={Handshake} color="#EC4899" />
        <KpiCard title="Marchés agricoles" value={kpis?.marches ?? '—'} icon={Building2} color="#EF4444" />
      </div>

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Cartographie de l&apos;intensité agricole</h2>
            <p className="text-xs text-gray-500">
              Zones à statistiques élevées :{' '}
              {highZones.length ? highZones.map((z) => z.region).join(', ') : '—'}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <RegionalIntensityMap metrics={regionalMetrics} height={340} />
          <RegionalRankingPanel metrics={regionalMetrics} layout="horizontal" />
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <div className="mb-2 flex gap-2">
            <button
              type="button"
              onClick={() => setCompositionMode('absolute')}
              className={`rounded-full px-3 py-1 text-xs font-medium ${compositionMode === 'absolute' ? 'bg-[#7B3FE4] text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              Absolu
            </button>
            <button
              type="button"
              onClick={() => setCompositionMode('percent')}
              className={`rounded-full px-3 py-1 text-xs font-medium ${compositionMode === 'percent' ? 'bg-[#7B3FE4] text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              % structure
            </button>
          </div>
          <ExploitationCompositionChart data={density} mode={compositionMode} />
        </div>
        <DonutChart
          title="Part nationale par type"
          subtitle="Répartition petites / plantations / grandes exploitations"
          data={[
            { name: 'Petites', value: kpis?.petites_exploitations ?? 0, color: '#7B3FE4' },
            { name: 'Plantations', value: kpis?.plantations ?? 0, color: '#10B981' },
            { name: 'Grandes', value: kpis?.grandes_exploitations ?? 0, color: '#3B82F6' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TopPrefecturesChart data={topPrefectures(prefectures)} />
        <RegionalRadarChart metrics={regionalMetrics} />
      </div>

      <StackedBarChart data={services} />

      <InsightCard insights={insights.length ? insights.slice(0, 4) : []} title="Insights IA — AgriInsight" />

      <ReportPanel
        title="Rapport national — Tableau de bord"
        description="Vue d'ensemble des indicateurs agricoles et insights clés"
        filename="rapport-national"
        fetchReport={fetchNationalReport}
      />

      <section>
        <h2 className="mb-3 text-sm font-semibold text-gray-800">Analyses approfondies</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {DATASETS.slice(0, 4).map((d) => (
            <Link
              key={d.id}
              to={d.path}
              className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm transition hover:border-[#7B3FE4]/40"
            >
              <span className="font-medium text-gray-700">{d.label}</span>
              <ArrowRight className="h-4 w-4 text-gray-300" strokeWidth={2} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
