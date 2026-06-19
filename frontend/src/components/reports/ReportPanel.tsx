import { useId, useState } from 'react';
import { Download, FileText, Loader2, Printer } from 'lucide-react';
import type { AnalysisReport } from '../../services/api';
import { getApiErrorMessage } from '../../services/api';
import { downloadMarkdownReport, printReportElement } from '../../utils/reportExport';

interface Props {
  title?: string;
  description?: string;
  fetchReport: () => Promise<AnalysisReport>;
  filename?: string;
}

export default function ReportPanel({
  title = "Rapport d'analyse",
  description = 'Synthèse exécutive et points clés générés automatiquement',
  fetchReport,
  filename = 'rapport-agriinsight',
}: Props) {
  const contentId = useId().replace(/:/g, '');
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = () => {
    setLoading(true);
    setError(null);
    fetchReport()
      .then(setReport)
      .catch((e) => setError(getApiErrorMessage(e)))
      .finally(() => setLoading(false));
  };

  const safeFilename = report
    ? `${filename}-${new Date(report.generated_at).toISOString().slice(0, 10)}`
    : filename;

  return (
    <div className="rounded-xl border border-[#e8dff5] bg-gradient-to-br from-[#f9f5ff] to-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4B0082]/10">
            <FileText className="h-5 w-5 text-[#4B0082]" strokeWidth={2} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
            <p className="text-xs text-gray-500">{description}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={generate}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-[#4B0082] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#3b0764] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
            Générer le rapport
          </button>
          {report && (
            <>
              <button
                type="button"
                onClick={() => downloadMarkdownReport(report.markdown, safeFilename)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <Download className="h-4 w-4" />
                Télécharger
              </button>
              <button
                type="button"
                onClick={() => printReportElement(contentId)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <Printer className="h-4 w-4" />
                Imprimer
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {report && (
        <div id={contentId} className="mt-6 space-y-5 text-sm">
          <p className="meta text-xs text-gray-400">
            {report.scope} · Généré le {new Date(report.generated_at).toLocaleString('fr-FR')}
          </p>

          <section>
            <h4 className="mb-2 font-semibold text-[#4B0082]">Résumé exécutif</h4>
            <p className="leading-relaxed text-gray-600">{report.executive_summary}</p>
          </section>

          {report.sections.map((section) => (
            <section key={section.title}>
              <h4 className="mb-2 font-semibold text-[#4B0082]">{section.title}</h4>
              {section.bullets && section.bullets.length > 0 && (
                <ul className="list-disc space-y-1 pl-5 text-gray-600">
                  {section.bullets.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              )}
              {section.paragraphs?.map((p, i) => (
                <p key={i} className="mt-2 leading-relaxed text-gray-600">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
