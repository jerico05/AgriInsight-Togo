import { Download } from 'lucide-react';
import { downloadCsvSections, slugifyFilename, type CsvSection } from '../../utils/csvExport';

interface Props {
  filename: string;
  sections: CsvSection[];
  disabled?: boolean;
  label?: string;
  className?: string;
}

export default function ExportCsvButton({
  filename,
  sections,
  disabled = false,
  label = 'Exporter CSV',
  className = '',
}: Props) {
  const handleExport = () => {
    if (disabled || sections.length === 0) return;
    const date = new Date().toISOString().slice(0, 10);
    downloadCsvSections(`${slugifyFilename(filename)}-${date}`, sections);
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={disabled || sections.length === 0}
      className={`inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:border-emerald-400 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      <Download className="h-4 w-4" strokeWidth={2} />
      {label}
    </button>
  );
}
