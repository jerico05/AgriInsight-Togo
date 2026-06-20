import { MapPinned } from 'lucide-react';
import DatasetAnalysisLayout from '../../components/analysis/DatasetAnalysisLayout';
import RegionProgressList from '../../components/RegionProgressList';
import { useApiData } from '../../hooks/useApiData';
import { fetchZaap } from '../../services/api';
import { buildZaapCsvSections } from '../../utils/analysisCsvExport';

export default function ZaapPage() {
  const { data: zaap } = useApiData('zaap', fetchZaap);

  const regionData = zaap?.by_region
    ? Object.entries(zaap.by_region).map(([region, total]) => ({ region, total }))
    : [];

  return (
    <DatasetAnalysisLayout
      layerId="zaap_formes"
      color="#F59E0B"
      title="ZAAP"
      description="Couverture des Zones d'Aménagement Agricole Planifiées : périmètres, superficie et répartition territoriale."
      icon={MapPinned}
      isPolygon
      exportFilename="zaap"
      extraCsvSections={zaap ? buildZaapCsvSections(zaap) : []}
      extraKpis={
        zaap
          ? [
              { label: 'Superficie (ha)', value: zaap.area_ha.toLocaleString('fr-FR') },
              { label: 'Progression objectif', value: `${zaap.progress_pct} %` },
            ]
          : []
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div className="rounded-lg border border-amber-100 bg-amber-50/50 p-5">
            <h3 className="text-sm font-semibold text-amber-900">Couverture nationale</h3>
            <p className="mt-2 text-3xl font-bold text-amber-700">{zaap?.total ?? '—'}</p>
            <p className="text-sm text-amber-800/70">zones aménagées recensées (opendata.gouv.tg)</p>
          </div>
          <div className="rounded-lg border border-amber-100 bg-amber-50/50 p-5">
            <h3 className="text-sm font-semibold text-amber-900">Objectif national</h3>
            <p className="mt-2 text-3xl font-bold text-amber-700">{zaap?.national_target ?? '—'}</p>
            <p className="text-sm text-amber-800/70">
              ZAAP prévues ({zaap?.target_label ?? 'Feuille de route 2025'})
            </p>
          </div>
        </div>
        {regionData.length > 0 && (
          <RegionProgressList
            data={regionData}
            title="Distribution des ZAAP par région"
            subtitle="Nombre de périmètres aménagés par région administrative"
            color="#F59E0B"
          />
        )}
      </div>
    </DatasetAnalysisLayout>
  );
}
