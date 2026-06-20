import { Navigation } from 'lucide-react';
import AccessibilityMetricsChart from '../../components/charts/AccessibilityMetricsChart';
import ExportCsvButton from '../../components/export/ExportCsvButton';
import KpiCard from '../../components/KpiCard';
import StackedBarChart from '../../components/StackedBarChart';
import PageLoader from '../../components/ui/PageLoader';
import { useApiData } from '../../hooks/useApiData';
import { fetchAccessibility, fetchAccessibilityReport, fetchCooperatives } from '../../services/api';
import { buildAccessibilityCsvSections } from '../../utils/analysisCsvExport';
import ReportPanel from '../../components/reports/ReportPanel';

export default function AccessibilitePage() {
  const { data: access, loading: loadingAccess } = useApiData('accessibility', fetchAccessibility);
  const { data: cooperatives, loading: loadingCoop } = useApiData('cooperatives', fetchCooperatives);

  const services = cooperatives?.services_by_region ?? {};
  const loading = loadingAccess || loadingCoop;
  const csvSections =
    access && !loading ? buildAccessibilityCsvSections(access, services) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 text-white">
              <Navigation className="h-5 w-5" strokeWidth={2} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">Accessibilité aux services</h1>
          </div>
          <p className="text-sm text-gray-500">
            Analyse des distances et de la distribution régionale des services agricoles essentiels
            {access?.sample_size ? ` (échantillon : ${access.sample_size} exploitations)` : ''}.
          </p>
        </div>
        <ExportCsvButton filename="accessibilite" sections={csvSections} disabled={loading || !access} />
      </div>

      {loading && <PageLoader label="Chargement des indicateurs d'accessibilité…" />}

      {access && !loading && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard title="Distance moy. marché" value={`${access.avg_distance_marche_km} km`} icon={Navigation} color="#EF4444" />
            <KpiCard title="Distance moy. coopérative" value={`${access.avg_distance_coop_km} km`} icon={Navigation} color="#EC4899" />
            <KpiCard title="Distance moy. pépinière" value={`${access.avg_distance_pepiniere_km} km`} icon={Navigation} color="#14B8A6" />
            <KpiCard title="< 5 km d'un marché" value={`${access.pct_within_5km_marche} %`} icon={Navigation} color="#6366F1" />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <AccessibilityMetricsChart
              avgMarche={access.avg_distance_marche_km}
              avgCoop={access.avg_distance_coop_km}
              avgPepiniere={access.avg_distance_pepiniere_km}
              pctWithin5km={access.pct_within_5km_marche}
            />
            <StackedBarChart data={services} />
          </div>
        </>
      )}

      <ReportPanel
        title="Rapport — Accessibilité aux services"
        description="Distances moyennes, couverture régionale et recommandations"
        filename="rapport-accessibilite"
        fetchReport={fetchAccessibilityReport}
      />
    </div>
  );
}
