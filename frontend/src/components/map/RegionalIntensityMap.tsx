import { useEffect } from 'react';
import { MapContainer, Rectangle, TileLayer, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import { REGION_BOUNDS, TOGO_BOUNDS, TOGO_CENTER, TOGO_ZOOM } from '../../config/datasets';
import type { RegionalMetric } from '../../utils/regionalAnalytics';
import { intensityColor } from '../../utils/chartTheme';

interface Props {
  metrics: RegionalMetric[];
  height?: number;
  mode?: 'intensity' | 'priority';
}

function FitTogo() {
  const map = useMap();
  useEffect(() => {
    map.setMaxBounds(L.latLngBounds(TOGO_BOUNDS));
    map.fitBounds(TOGO_BOUNDS, { padding: [16, 16], maxZoom: 8 });
  }, [map]);
  return null;
}

export default function RegionalIntensityMap({ metrics, height = 360, mode = 'intensity' }: Props) {
  return (
    <div
      className="relative overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
      style={{ height }}
    >
      <MapContainer center={TOGO_CENTER} zoom={TOGO_ZOOM} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OSM" />
        <FitTogo />
        {metrics.map((m) => {
          const bounds = REGION_BOUNDS[m.region];
          const [[latMin, lngMin], [latMax, lngMax]] = bounds;
          const isHigh = m.tier === 'élevé';
          return (
            <Rectangle
              key={m.region}
              bounds={[
                [latMin, lngMin],
                [latMax, lngMax],
              ]}
              pathOptions={{
                color: isHigh ? '#4B0082' : '#9ca3af',
                weight: isHigh ? 2.5 : 1,
                fillColor: intensityColor(m.compositeScore),
                fillOpacity: 0.45 + m.compositeScore * 0.35,
              }}
            >
              <Tooltip direction="top" sticky>
                <div className="text-xs leading-relaxed">
                  <strong>{m.region}</strong>
                  {mode === 'priority' ? (
                    <>
                      {' '}
                      — priorité {m.tier}
                      <br />
                      Rang #{m.rank} · score {Math.round(m.compositeScore * 100)}/100
                    </>
                  ) : (
                    <>
                      {' '}
                      — intensité {m.tier}
                      <br />
                      Rang #{m.rank} · score {(m.compositeScore * 100).toFixed(0)}/100
                    </>
                  )}
                  <br />
                  {m.exploitations.toLocaleString('fr-FR')} exploitations
                  <br />
                  {m.servicesTotal.toLocaleString('fr-FR')} services agricoles
                </div>
              </Tooltip>
            </Rectangle>
          );
        })}
      </MapContainer>
      <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-md bg-white/95 px-2.5 py-1.5 text-[11px] shadow-sm">
        <span className="font-medium text-gray-700">
          {mode === 'priority' ? 'Priorité d\'investissement' : 'Intensité agricole'}
        </span>
        <span className="h-2 w-8 rounded-sm bg-gradient-to-r from-[#ddd6fe] to-[#7B3FE4]" />
        <span className="text-gray-400">faible → élevée</span>
      </div>
    </div>
  );
}
