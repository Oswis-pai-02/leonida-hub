import L from 'leaflet';
import { getCategoryMeta } from '../constants/gameData';

export const MAP_IMAGE_URL = '/leonida-map.webp';
export const MAP_WIDTH = 733;
export const MAP_HEIGHT = 1024;
export const MAP_BOUNDS = [
  [0, 0],
  [MAP_HEIGHT, MAP_WIDTH],
];
export const MAP_MAX_BOUNDS = [
  [-120, -120],
  [MAP_HEIGHT + 120, MAP_WIDTH + 120],
];

/**
 * Converts normalized 0-100 (x: left->right, y: top->bottom) coordinates
 * into Leaflet CRS.Simple [lat, lng] matching the 733x1024 aspect ratio.
 */
export function toLeafletLatLng(mapX, mapY) {
  const clampedX = Math.max(0, Math.min(100, Number(mapX)));
  const clampedY = Math.max(0, Math.min(100, Number(mapY)));
  const lat = ((100 - clampedY) / 100) * MAP_HEIGHT;
  const lng = (clampedX / 100) * MAP_WIDTH;
  return [lat, lng];
}

/**
 * Converts Leaflet CRS.Simple [lat, lng] back to normalized 0-100 coordinates.
 */
export function fromLeafletLatLng(lat, lng) {
  const mapX = Math.max(0, Math.min(100, (lng / MAP_WIDTH) * 100));
  const mapY = Math.max(0, Math.min(100, (1 - lat / MAP_HEIGHT) * 100));
  return {
    mapX: Number(mapX.toFixed(1)),
    mapY: Number(mapY.toFixed(1)),
  };
}

function getCategorySvgGlyph(category) {
  switch (category) {
    case 'Bancos y Robos':
      return '<path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 3l9 5H3l9-5z"/>';
    case 'Joyerías y Cajas Fuertes':
      return '<path d="M6 3h12l4 6-10 12L2 9l4-6z"/>';
    case 'Dinero y Cajeros':
      return '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>';
    case 'Autos Raros':
      return '<path d="M5 17H3v-5l2-5h14l2 5v5h-2M5 17a2 2 0 1 0 4 0M15 17a2 2 0 1 0 4 0M5 12h14"/>';
    case 'Misiones Secundarias':
      return '<circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/>';
    case 'Armas Únicas':
      return '<circle cx="12" cy="12" r="8"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>';
    case 'Easter Eggs':
      return '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z"/>';
    default:
      return '<circle cx="12" cy="12" r="4"/>';
  }
}

export function createCategoryMarkerIcon(category, isFound = false) {
  const meta = getCategoryMeta(category);
  const ringColor = isFound ? '#34d399' : meta.color;
  const glyph = getCategorySvgGlyph(category);

  return L.divIcon({
    className: 'leonida-custom-pin',
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    html: `
      <div style="position:relative;width:34px;height:34px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:-4px;border-radius:9999px;background:${ringColor};opacity:0.32;filter:blur(5px);"></span>
        <span style="position:relative;width:32px;height:32px;border-radius:9999px;background:#0e0b1f;border:2.5px solid ${ringColor};box-shadow:0 0 14px ${ringColor};display:flex;align-items:center;justify-content:center;color:${ringColor};transition:transform 0.15s ease;">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${glyph}</svg>
        </span>
      </div>
    `,
  });
}

export function createPickerPinIcon() {
  return L.divIcon({
    className: 'leonida-picker-pin',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    html: `
      <div style="position:relative;width:32px;height:32px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:-6px;border-radius:9999px;background:#ff2a85;opacity:0.4;filter:blur(6px);"></span>
        <span style="position:relative;width:26px;height:26px;border-radius:9999px;background:#ff2a85;border:2.5px solid #ffffff;box-shadow:0 0 18px #ff2a85;display:flex;align-items:center;justify-content:center;color:#ffffff;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
        </span>
      </div>
    `,
  });
}
