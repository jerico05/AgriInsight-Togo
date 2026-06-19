import L from 'leaflet';

/** Icône pin de localisation colorée par type de donnée */
export function createLocationPinIcon(color: string, size = 28): L.DivIcon {
  const h = Math.round(size * 1.28);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${h}" viewBox="0 0 24 32" fill="none">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 20 12 20s12-11 12-20C24 5.373 18.627 0 12 0z" fill="${color}" stroke="white" stroke-width="1.5"/>
      <circle cx="12" cy="11" r="4" fill="white" opacity="0.95"/>
    </svg>`;

  return L.divIcon({
    html: svg,
    className: 'location-pin-icon',
    iconSize: [size, h],
    iconAnchor: [size / 2, h],
    popupAnchor: [0, -h + 4],
  });
}
