import { useEffect, useState } from 'react';
import { checkHealth, getApiErrorMessage } from '../services/api';

export function useBackendHealth() {
  const [online, setOnline] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  const probe = () => {
    checkHealth()
      .then(() => {
        setOnline(true);
        setError(null);
      })
      .catch((e) => {
        setOnline(false);
        setError(getApiErrorMessage(e));
      });
  };

  useEffect(() => {
    probe();
    const id = setInterval(probe, 30000);
    return () => clearInterval(id);
  }, []);

  return { online, error, retry: probe };
}
