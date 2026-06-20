import { Handshake } from 'lucide-react';
import DatasetAnalysisLayout from '../../components/analysis/DatasetAnalysisLayout';
import CooperativeRatioChart from '../../components/charts/CooperativeRatioChart';
import StackedBarChart from '../../components/StackedBarChart';
import { useApiData } from '../../hooks/useApiData';
import { fetchCooperatives } from '../../services/api';
import { buildCooperativesCsvSections } from '../../utils/analysisCsvExport';

export default function CooperativesPage() {
  const { data } = useApiData('cooperatives', fetchCooperatives);

  const services = data?.services_by_region ?? {};
  const ratios = data?.ratios_per_1000_exploitations ?? {};

  const avgRatio = Object.values(ratios).length
    ? (Object.values(ratios).reduce((a, b) => a + b, 0) / Object.values(ratios).length).toFixed(1)
    : '—';

  return (
    <DatasetAnalysisLayout
      layerId="cooperatives"
      color="#EC4899"
      title="Coopératives agricoles"
      description="Cartographie et analyse du réseau coopératif togolais : densité, couverture régionale et ratios d'organisation."
      icon={Handshake}
      extraKpis={[{ label: 'Ratio moy. / 1000 exp.', value: avgRatio }]}
      exportFilename="cooperatives"
      extraCsvSections={data ? buildCooperativesCsvSections(data) : []}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CooperativeRatioChart ratios={ratios} />
        <StackedBarChart data={services} />
      </div>
    </DatasetAnalysisLayout>
  );
}
