import { AlertCircle, RefreshCw } from 'lucide-react';
import { useBackendHealth } from '../hooks/useBackendHealth';

export default function BackendBanner() {
  const { online, error, retry } = useBackendHealth();

  if (online !== false) return null;

  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      <div className="flex items-center gap-2">
        <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={2} />
        <span>
          Backend inaccessible — {error || 'lancez le backend (cd backend && .\\run.ps1).'}
        </span>
      </div>
      <button
        type="button"
        onClick={retry}
        className="flex shrink-0 items-center gap-1 rounded-md bg-red-100 px-3 py-1.5 text-xs font-medium hover:bg-red-200"
      >
        <RefreshCw className="h-3.5 w-3.5" strokeWidth={2} />
        Réessayer
      </button>
    </div>
  );
}
