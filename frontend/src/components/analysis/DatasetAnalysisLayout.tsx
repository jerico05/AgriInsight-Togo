import { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AlertCircle, ArrowLeft, MapPin, RefreshCw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import RegionProgressList from '../RegionProgressList';
import ReportPanel from '../reports/ReportPanel';
import TogoMap from '../map/TogoMap';
import {
  fetchLayer,
  fetchLayerAnalysis,
  fetchLayerReport,
  getApiErrorMessage,
  statsFromGeojson,
  type LayerAnalysis,
} from '../../services/api';
import { REGIONS } from '../../config/datasets';
import ExportCsvButton from '../export/ExportCsvButton';
import { buildLayerAnalysisCsvSections } from '../../utils/analysisCsvExport';
import type { CsvSection } from '../../utils/csvExport';

interface Props {
  layerId: string;
  color: string;
  title: string;
  description: string;
  icon: LucideIcon;
  isPolygon?: boolean;
  children?: React.ReactNode;
  extraKpis?: { label: string; value: string | number }[];
  extraCsvSections?: CsvSection[];
  exportFilename?: string;
}

export default function DatasetAnalysisLayout({
  layerId,
  color,
  title,
  description,
  icon: Icon,
  isPolygon = false,
  children,
  extraKpis = [],
  extraCsvSections = [],
  exportFilename,
}: Props) {
  const [searchParams, setSearchParams] = useSearchParams();
  const regionParam = searchParams.get('region');
  const region =
    regionParam && REGIONS.includes(regionParam as (typeof REGIONS)[number]) ? regionParam : 'all';

  const setRegion = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'all') next.delete('region');
    else next.set('region', value);
    setSearchParams(next, { replace: true });
  };

  const [analysis, setAnalysis] = useState<LayerAnalysis | null>(null);
  const [geojson, setGeojson] = useState<GeoJSON.FeatureCollection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [warn, setWarn] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    setError(null);
    setWarn(null);

    const apiRegion = region === 'all' ? undefined : region;

    Promise.allSettled([
      fetchLayerAnalysis(layerId, apiRegion),
      fetchLayer(layerId, apiRegion, 1500),
    ])
      .then(([analysisResult, layerResult]) => {
        let geo: GeoJSON.FeatureCollection | null = null;
        let err: string | null = null;

        if (layerResult.status === 'fulfilled') {
          geo = layerResult.value;
          setGeojson(geo);
        } else {
          setGeojson(null);
          err = getApiErrorMessage(layerResult.reason);
        }

        if (analysisResult.status === 'fulfilled') {
          setAnalysis(analysisResult.value);
        } else if (geo && geo.features.length > 0) {
          setAnalysis(statsFromGeojson(layerId, geo, color));
          setWarn(
            'Statistiques calculées localement — endpoint d\'analyse indisponible. Redémarrez le backend.'
          );
        } else if (!err) {
          err = getApiErrorMessage(analysisResult.reason);
        }

        setError(err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layerId, region]);

  const regionData =
    region !== 'all' && analysis
      ? [{ region, total: analysis.total }]
      : analysis
        ? REGIONS.map((r) => ({
            region: r,
            total: analysis.by_region[r] ?? 0,
          })).filter((d) => d.total > 0)
        : [];

  const prefectureData = analysis
    ? Object.entries(analysis.top_prefectures).map(([pref, total]) => ({ region: pref, total }))
    : [];

  const totalLabel = region !== 'all' ? `Total — ${region}` : 'Total recensé';
  const regionListTitle =
    region !== 'all' ? `Préfectures — ${region}` : 'Répartition par région';

  const csvSections =
    analysis && !loading
      ? buildLayerAnalysisCsvSections(
          title,
          layerId,
          region,
          analysis,
          geojson,
          extraCsvSections,
        )
      : [];

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" strokeWidth={2} />
            {error}
          </div>
          <button
            type="button"
            onClick={loadData}
            className="flex items-center gap-1 rounded-md bg-red-100 px-3 py-1 text-xs font-medium"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
            Réessayer
          </button>
        </div>
      )}

      {warn && !error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {warn}
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <Link
            to="/"
            className="mt-1 flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition hover:border-[#7B3FE4] hover:text-[#7B3FE4]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          </Link>
          <div>
            <div className="mb-2 flex items-center gap-2">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: color }}
              >
                <Icon className="h-5 w-5" strokeWidth={2} />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-800">{title}</h1>
            </div>
            <p className="max-w-2xl text-sm text-gray-500">{description}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportCsvButton
            filename={exportFilename ?? layerId}
            sections={csvSections}
            disabled={loading || !analysis}
          />
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-[#7B3FE4]"
            aria-label="Filtrer par région"
          >
            <option value="all">Toutes les régions</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
      </div>

      {region !== 'all' && !loading && geojson?.features.length === 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Aucune donnée pour la région « {region} » dans cette couche.
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{totalLabel}</p>
          <p className="mt-1 text-2xl font-bold text-gray-800">
            {loading ? '…' : (analysis?.total?.toLocaleString('fr-FR') ?? '—')}
          </p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            {region !== 'all' ? 'Préfectures' : 'Régions couvertes'}
          </p>
          <p className="mt-1 text-2xl font-bold text-gray-800">
            {loading ? '…' : region !== 'all' ? prefectureData.length : regionData.length}
          </p>
        </div>
        <div className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Affichés sur carte</p>
          <p className="mt-1 text-2xl font-bold text-gray-800">
            {loading ? '…' : (geojson?.features.length.toLocaleString('fr-FR') ?? '—')}
          </p>
        </div>
        {extraKpis.map((k) => (
          <div key={k.label} className="rounded-lg bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{k.label}</p>
            <p className="mt-1 text-2xl font-bold text-gray-800">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
            <MapPin className="h-4 w-4" style={{ color }} strokeWidth={2} />
            Localisation au Togo
          </div>
          <TogoMap
            layerId={layerId}
            color={color}
            geojson={geojson}
            isPolygon={isPolygon}
            loading={loading}
            height={340}
            regionFilter={region}
          />
        </div>
        <div className="lg:col-span-2">
          <RegionProgressList
            data={
              region !== 'all'
                ? prefectureData.length
                  ? prefectureData
                  : [{ region: '—', total: 0 }]
                : regionData.length
                  ? regionData
                  : [{ region: '—', total: 0 }]
            }
            title={regionListTitle}
          />
        </div>
      </div>

      {region === 'all' && prefectureData.length > 0 && (
        <RegionProgressList data={prefectureData} title="Top préfectures" />
      )}

      {children}

      {!loading && analysis && (
        <ReportPanel
          title={`Rapport — ${title}`}
          description="Synthèse des statistiques et répartition territoriale de cette couche"
          filename={`rapport-${layerId}`}
          fetchReport={() => fetchLayerReport(layerId, region === 'all' ? undefined : region)}
        />
      )}
    </div>
  );
}
