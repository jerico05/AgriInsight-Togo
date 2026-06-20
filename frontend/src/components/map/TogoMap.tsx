import { useEffect, useId } from 'react';
import { GeoJSON, MapContainer, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { Layer, PathOptions } from 'leaflet';
import { TOGO_BOUNDS, TOGO_CENTER, TOGO_ZOOM, REGION_BOUNDS, type TogoRegion } from '../../config/datasets';
import { createLocationPinIcon } from './pinIcon';
import MapMount from './MapMount';

interface TogoMapProps {
  layerId: string;
  color: string;
  geojson: GeoJSON.FeatureCollection | null;
  isPolygon?: boolean;
  height?: number;
  loading?: boolean;
  regionFilter?: string;
}

function isAreaGeometry(type: string | undefined): boolean {
  return type === 'Polygon' || type === 'MultiPolygon';
}

function LockTogoView({
  focusRegion,
  geojson,
}: {
  focusRegion?: string;
  geojson?: GeoJSON.FeatureCollection | null;
}) {
  const map = useMap();
  useEffect(() => {
    map.setMaxBounds(L.latLngBounds(TOGO_BOUNDS));

    if (focusRegion && focusRegion !== 'all' && focusRegion in REGION_BOUNDS) {
      map.fitBounds(REGION_BOUNDS[focusRegion as TogoRegion], {
        padding: [28, 28],
        maxZoom: 10,
      });
      return;
    }

    if (geojson && geojson.features.length > 0) {
      const layer = L.geoJSON(geojson);
      const bounds = layer.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [20, 20], maxZoom: 9 });
        return;
      }
    }

    map.fitBounds(TOGO_BOUNDS, { padding: [12, 12], maxZoom: 8 });
  }, [map, focusRegion, geojson]);
  return null;
}

function getFeatureLabel(props: Record<string, unknown>, layerId: string): string {
  return String(
    props.exploitation_nom ||
      props.nom ||
      props.nom_localite ||
      props.nom_cooperative ||
      props.nom_marche ||
      props.nom_zaap ||
      layerId
  );
}

function pinSizeForCount(count: number): number {
  if (count > 800) return 12;
  if (count > 400) return 16;
  if (count > 150) return 20;
  return 24;
}

export default function TogoMap({
  layerId,
  color,
  geojson,
  isPolygon = false,
  height = 320,
  loading = false,
  regionFilter = 'all',
}: TogoMapProps) {
  const mapKey = useId();
  const featureCount = geojson?.features.length ?? 0;
  const pinSize = pinSizeForCount(featureCount);

  const polygonStyle: PathOptions = {
    color,
    weight: 2,
    fillColor: color,
    fillOpacity: 0.2,
  };

  return (
    <div
      className="relative overflow-hidden rounded-lg border border-gray-200 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.08)]"
      style={{ height }}
    >
      {loading && (
        <div className="absolute inset-0 z-[500] flex items-center justify-center bg-white/70 text-sm text-gray-500">
          Chargement de la carte…
        </div>
      )}
      <MapMount>
      <MapContainer
        key={mapKey}
        center={TOGO_CENTER}
        zoom={TOGO_ZOOM}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom
        minZoom={6}
        maxZoom={12}
      >
        <TileLayer
          attribution='&copy; <a href="https://openstreetmap.org">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LockTogoView focusRegion={regionFilter} geojson={geojson} />
        {geojson && geojson.features.length > 0 && (
          <GeoJSON
            key={`${layerId}-${regionFilter}-${geojson.features.length}-${pinSize}`}
            data={geojson}
            style={(feature) => {
              const type = feature?.geometry?.type;
              if (isPolygon || isAreaGeometry(type)) return polygonStyle;
              return {};
            }}
            pointToLayer={(feature, latlng) => {
              const type = feature.geometry?.type;
              if (isPolygon || isAreaGeometry(type)) {
                return L.circleMarker(latlng, { radius: 0, opacity: 0 });
              }
              return L.marker(latlng, { icon: createLocationPinIcon(color, pinSize) });
            }}
            onEachFeature={(feature, layer: Layer) => {
              const p = (feature.properties ?? {}) as Record<string, unknown>;
              const region = p.region || p.region_nom_bdd || '';
              const prefecture = p.prefecture || p.prefecture_nom_bdd || '';
              layer.bindPopup(
                `<div style="font-family:Inter,sans-serif;font-size:13px;line-height:1.5">
                  <strong style="color:${color}">${getFeatureLabel(p, layerId)}</strong><br/>
                  <span style="color:#666">${region}${prefecture ? ` · ${prefecture}` : ''}</span>
                </div>`
              );
            }}
          />
        )}
      </MapContainer>
      </MapMount>
      <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1.5 text-xs shadow-sm">
        <span className="inline-block h-3 w-3 rounded-sm" style={{ background: color }} />
        <span className="font-medium text-gray-700">Togo</span>
        {geojson && (
          <span className="text-gray-400">
            · {geojson.features.length.toLocaleString('fr-FR')} point{geojson.features.length > 1 ? 's' : ''}
            {regionFilter !== 'all' ? ` · ${regionFilter}` : ''}
          </span>
        )}
      </div>
    </div>
  );
}
