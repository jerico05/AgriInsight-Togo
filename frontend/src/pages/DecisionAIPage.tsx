import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Brain, Sparkles } from 'lucide-react';
import PriorityRankingPanel from '../components/decision/PriorityRankingPanel';
import RecommendationPanel from '../components/decision/RecommendationPanel';
import InsightCard from '../components/InsightCard';
import RegionalIntensityMap from '../components/map/RegionalIntensityMap';
import ReportPanel from '../components/reports/ReportPanel';
import { type TogoRegion } from '../config/datasets';
import { fetchDecisionAnalysis, fetchDecisionReport, getApiErrorMessage, type DecisionAnalysis, type PriorityRegion } from '../services/api';
import type { RegionalMetric } from '../utils/regionalAnalytics';

function toMapMetrics(regions: PriorityRegion[]): RegionalMetric[] {
  return regions.map((r) => ({
    region: r.region as TogoRegion,
    exploitations: r.exploitations,
    cooperatives: r.cooperatives,
    marches: r.marches,
    pepinieres: r.pepinieres,
    zaap: r.zaap,
    servicesTotal: r.marches + r.cooperatives + r.pepinieres,
    compositeScore: r.score / 100,
    rank: r.rank,
    tier: r.score >= 70 ? 'élevé' : r.score >= 45 ? 'modéré' : 'faible',
  }));
}

export default function DecisionAIPage() {
  const [data, setData] = useState<DecisionAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDecisionAnalysis()
      .then(setData)
      .catch((e) => setError(getApiErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  const mapMetrics = useMemo(
    () => (data ? toMapMetrics(data.priority_regions) : []),
    [data]
  );

  return (
    <div className="space-y-8">
      <div>
        <div className="mb-2 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4B0082] text-white">
            <Brain className="h-5 w-5" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">IA décisionnelle</h1>
            <p className="text-sm text-gray-500">
              Aide à la décision territoriale — priorités d&apos;investissement et recommandations d&apos;infrastructures
            </p>
          </div>
        </div>
      </div>

      {loading && <p className="text-sm text-gray-500">Analyse des territoires en cours…</p>}
      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      {data && (
        <>
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#7B3FE4]" strokeWidth={2} />
              <h2 className="text-sm font-semibold text-gray-900">Carte des priorités d&apos;investissement</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <div className="xl:col-span-2">
                <RegionalIntensityMap metrics={mapMetrics} height={380} mode="priority" />
              </div>
              <PriorityRankingPanel
                regions={data.priority_regions}
                weightsLabel={data.methodology.weights
                  ?.map((w) => `${w.pct} % ${w.label}`)
                  .join(' · ')}
              />
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">Marchés recommandés</h2>
            <RecommendationPanel
              title="Emplacements prioritaires pour de nouveaux marchés"
              subtitle="Forte production agricole + faible accessibilité aux marchés existants"
              kind="marches"
              items={data.recommendations.marches}
            />
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">Coopératives recommandées</h2>
            <RecommendationPanel
              title="Zones nécessitant un renforcement coopératif"
              subtitle="Beaucoup d'exploitations, faible couverture coopérative"
              kind="cooperatives"
              items={data.recommendations.cooperatives}
            />
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">Pépinières recommandées</h2>
            <RecommendationPanel
              title="Zones prioritaires pour l'accès aux intrants"
              subtitle="Forte activité agricole, faible présence de pépinières"
              kind="pepinieres"
              items={data.recommendations.pepinieres}
            />
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">ZAAP recommandées</h2>
            <RecommendationPanel
              title="Territoires candidats à l'extension des ZAAP"
              subtitle="Densité agricole élevée, couverture ZAAP insuffisante"
              kind="zaap"
              items={data.recommendations.zaap}
            />
          </section>

          {data.critical_zones.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600" strokeWidth={2} />
                <h2 className="text-sm font-semibold text-gray-900">Zones critiques détectées</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {data.critical_zones.map((z) => (
                  <div
                    key={z.region}
                    className="rounded-xl border border-red-100 bg-red-50/40 p-4"
                  >
                    <p className="text-sm font-semibold text-red-800">{z.region}</p>
                    <p className="mt-1 text-xs text-red-700/90">{z.summary}</p>
                    <ul className="mt-2 space-y-0.5 text-[11px] text-red-600">
                      {z.deficits.map((d) => (
                        <li key={d}>• {d}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">Insights automatiques</h2>
            <InsightCard
              insights={data.insights}
              title="Interprétations IA — AgriInsight"
            />
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-900">Rapport IA</h2>
            <ReportPanel
              title="Rapport IA — Aide à la décision"
              description="Synthèse exécutive, zones prioritaires et actions recommandées"
              filename="rapport-ia-decision"
              fetchReport={fetchDecisionReport}
            />
          </section>
        </>
      )}
    </div>
  );
}
