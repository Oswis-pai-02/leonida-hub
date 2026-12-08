import { useEffect, useState } from 'react';
import L from 'leaflet';
import {
  ImageOverlay,
  MapContainer,
  Marker,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { Crosshair, MapPin, Trash2 } from 'lucide-react';
import { getRegionMeta } from '../constants/gameData';
import {
  MAP_BOUNDS,
  MAP_IMAGE_URL,
  MAP_MAX_BOUNDS,
  createPickerPinIcon,
  fromLeafletLatLng,
  toLeafletLatLng,
} from '../utils/mapUtils';

function PickerEvents({ disabled, onPick }) {
  useMapEvents({
    click(e) {
      if (disabled) return;
      const coords = fromLeafletLatLng(e.latlng.lat, e.latlng.lng);
      onPick(coords);
    },
  });
  return null;
}

function PickerFocusController({ focusTarget }) {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
      map.fitBounds(MAP_BOUNDS, { padding: [8, 8] });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    if (!focusTarget) return;
    map.flyTo(toLeafletLatLng(focusTarget.x, focusTarget.y), 0.25, {
      duration: 0.5,
    });
  }, [map, focusTarget]);

  return null;
}

export default function MiniMapPicker({
  region,
  mapX,
  mapY,
  onChange,
  disabled = false,
}) {
  const [focusTarget, setFocusTarget] = useState(null);
  const hasPin = typeof mapX === 'number' && typeof mapY === 'number';
  const regionMeta = getRegionMeta(region);

  const handleUseRegionCenter = () => {
    if (disabled || !regionMeta?.mapPos) return;
    onChange({
      mapX: regionMeta.mapPos.x,
      mapY: regionMeta.mapPos.y,
    });
    setFocusTarget({ ...regionMeta.mapPos, ts: Date.now() });
  };

  return (
    <div className="rounded-2xl border border-white/12 bg-[#0b0a14]/75 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-300 uppercase">
          <MapPin className="h-3.5 w-3.5 text-[#00f0ff]" />
          Ubicación en el Mapa Interactivo
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={handleUseRegionCenter}
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-[#00f0ff]/35 bg-[#00f0ff]/10 px-2 py-1 text-[11px] font-semibold text-[#8cf8ff] transition-colors hover:bg-[#00f0ff]/20 disabled:opacity-50"
          >
            <Crosshair className="h-3 w-3" />
            Centrar en {region}
          </button>
          {hasPin && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onChange({ mapX: null, mapY: null })}
              className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-slate-400 hover:border-rose-500/40 hover:text-rose-300"
            >
              <Trash2 className="h-3 w-3" />
              Quitar pin
            </button>
          )}
        </div>
      </div>

      <div className="relative h-64 w-full overflow-hidden rounded-xl border border-white/10 bg-[#061826] sm:h-72">
        <MapContainer
          crs={L.CRS.Simple}
          bounds={MAP_BOUNDS}
          maxBounds={MAP_MAX_BOUNDS}
          maxBoundsViscosity={0.85}
          minZoom={-1.5}
          maxZoom={2}
          zoomSnap={0.25}
          attributionControl={false}
          className="h-full w-full cursor-crosshair"
        >
          <ImageOverlay url={MAP_IMAGE_URL} bounds={MAP_BOUNDS} />
          <PickerFocusController focusTarget={focusTarget} />
          <PickerEvents disabled={disabled} onPick={onChange} />
          {hasPin && (
            <Marker
              position={toLeafletLatLng(mapX, mapY)}
              icon={createPickerPinIcon()}
            />
          )}
        </MapContainer>
      </div>

      <p className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
        <span>Haz clic sobre el mapa (puedes hacer zoom) para marcar el punto exacto.</span>
        <span className="font-tech font-bold text-[#00f0ff]">
          {hasPin ? `X: ${mapX} · Y: ${mapY}` : 'Sin coordenadas'}
        </span>
      </p>
    </div>
  );
}
