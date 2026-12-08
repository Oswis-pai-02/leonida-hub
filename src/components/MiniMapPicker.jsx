import { Crosshair, MapPin, Trash2 } from 'lucide-react';
import LeonidaMapSvg from './LeonidaMapSvg';
import { getRegionMeta } from '../constants/gameData';

export default function MiniMapPicker({
  region,
  mapX,
  mapY,
  onChange,
  disabled = false,
}) {
  const hasPin = typeof mapX === 'number' && typeof mapY === 'number';
  const regionMeta = getRegionMeta(region);

  const handleMapClick = (e) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(2, Math.min(98, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(2, Math.min(98, ((e.clientY - rect.top) / rect.height) * 100));
    onChange({
      mapX: Number(x.toFixed(1)),
      mapY: Number(y.toFixed(1)),
    });
  };

  const handleUseRegionCenter = () => {
    if (disabled || !regionMeta?.mapPos) return;
    onChange({
      mapX: regionMeta.mapPos.x,
      mapY: regionMeta.mapPos.y,
    });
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
            Marcar en {region}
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

      <div
        onClick={handleMapClick}
        className="relative aspect-[16/10] w-full cursor-crosshair overflow-hidden rounded-xl border border-white/10 bg-[#06050e]"
        title="Haz clic en el mapa para marcar la ubicación exacta"
      >
        <LeonidaMapSvg compact />

        {hasPin && (
          <div
            style={{
              left: `${mapX}%`,
              top: `${mapY}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="pointer-events-none absolute z-20"
          >
            <span className="absolute -inset-2 animate-ping rounded-full bg-[#ff2a85]/50" />
            <span className="relative flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#ff2a85] text-white shadow-[0_0_16px_#ff2a85]">
              <MapPin className="h-3.5 w-3.5" />
            </span>
          </div>
        )}
      </div>

      <p className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
        <span>Haz clic sobre el mapa para colocar el pin exacto del hallazgo.</span>
        <span className="font-tech font-bold text-[#00f0ff]">
          {hasPin ? `X: ${mapX} · Y: ${mapY}` : 'Sin coordenadas'}
        </span>
      </p>
    </div>
  );
}
