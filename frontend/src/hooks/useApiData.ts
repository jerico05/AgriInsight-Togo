import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../services/api';
import { cachedFetch } from '../services/apiCache';

interface Options {
  enabled?: boolean;
}

export function useApiData<T>(key: string, fetcher: () => Promise<T>, options: Options = {}) {
  const { enabled = true } = options;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    cachedFetch(key, fetcher)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((e) => {
        if (!cancelled) setError(getApiErrorMessage(e));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // fetcher volontairement exclu — la clé identifie l'appel API
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  return { data, loading, error };
}
