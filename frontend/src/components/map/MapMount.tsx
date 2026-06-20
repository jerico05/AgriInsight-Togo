import { useEffect, useState, type ReactNode } from 'react';

/** Évite l’erreur Leaflet « Map container is already initialized » (React StrictMode). */
export default function MapMount({ children, fallback }: { children: ReactNode; fallback?: ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted) {
    return (
      fallback ?? (
        <div className="flex h-full w-full items-center justify-center text-sm text-gray-400">
          Chargement de la carte…
        </div>
      )
    );
  }

  return children;
}
