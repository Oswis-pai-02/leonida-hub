import { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import {
  ImageOverlay,
  MapContainer,
  Marker,
  Tooltip,
  useMap,
} from 'react-leaflet';
import { MapPin, Move, RotateCcw } from 'lucide-react';
import { CATEGORIES, REGIONS, getCategoryMeta } from '../constants/gameData';
import {
  MAP_BOUNDS,
  MAP_IMAGE_URL,
  MAP_MAX_BOUNDS,
  createCategoryMarkerIcon,
  toLeafletLatLng,
} from '../utils/mapUtils';

function MapController({ focusTarget, resetSignal }) {
  const map = useMap();

  useEffect(() => {
    map.fitBounds(MAP_BOUNDS, { padding: [16, 16] });
  }, [map, resetSignal]);

  useEffect(() => {
    if (!focusTarget) return;
    const latLng = toLeafletLatLng(focusTarget.x, focusTarget.y);
    map.flyTo(latLng, 0.85, { duration: 0.75 });
  }, [map, focusTarget]);

  return null;
}

export default function InteractiveMapView({
  posts,
  foundIds,
  spoilerFreeMode,
  revealedSpoilerIds,
  onSelectPost,
}) {
  const mappedPosts = useMemo(
    () =>
      posts.filter(
        (p) =>
          typeof p.mapX === 'number' &&
          typeof p.mapY === 'number' &&
          !Number.isNaN(p.mapX) &&
          !Number.isNaN(p.mapY)
      ),
    [posts]
  );

  // Trigger map flyTo / reset cleanly via state
  const [focusTarget, setFocusTarget] = useState(null);
  const [resetSignal, setResetSignal] = useState(0);

  return (
    <section className="glass-panel overflow-hidden rounded-3xl border border-white/12">
      {/* Map Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d0b1a]/85 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-tech inline-flex items-center gap-1.5 rounded-lg border border-[#00f0ff]/35 bg-[#00f0ff]/10 px-2.5 py-1 text-xs font-bold text-[#75f6ff]">
            <MapPin className="h-3.5 w-3.5" />
            {mappedPosts.length} hallazgos en el mapa
          </span>
          <span className="hidden items-center gap-1 text-xs text-slate-400 sm:inline-flex">
            <Move className="h-3.5 w-3.5" />
            Zoom fluido · Arrastra para explorar Leonida
          </span>
        </div>

        {/* Quick Region Jump Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {REGIONS.map((region) => (
            <button
              key={region.id}
              type="button"
              onClick={() =>
                setFocusTarget({ ...region.mapPos, ts: Date.now() })
              }
              className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-[#00f0ff]/45 hover:bg-[#00f0ff]/12 hover:text-white"
            >
              {region.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setFocusTarget(null);
              setResetSignal((n) => n + 1);
            }}
            title="Ver mapa completo"
            className="flex cursor-pointer items-center gap-1 rounded-lg border border-[#ff2a85]/35 bg-[#ff2a85]/12 px-2 py-1 text-[11px] font-semibold text-[#ff8ac0] transition-colors hover:bg-[#ff2a85]/25 hover:text-white"
          >
            <RotateCcw className="h-3 w-3" />
            Completo
          </button>
        </div>
      </div>

      {/* Leaflet Interactive Map */}
      <div className="relative h-[560px] w-full bg-[#061826] sm:h-[640px]">
        <MapContainer
          crs={L.CRS.Simple}
          bounds={MAP_BOUNDS}
          maxBounds={MAP_MAX_BOUNDS}
          maxBoundsViscosity={0.85}
          minZoom={-1}
          maxZoom={3.5}
          zoomSnap={0.25}
          zoomDelta={0.5}
          wheelPxPerZoomLevel={80}
          attributionControl={false}
          className="h-full w-full z-10"
        >
          <ImageOverlay url={MAP_IMAGE_URL} bounds={MAP_BOUNDS} />
          <MapController focusTarget={focusTarget} resetSignal={resetSignal} />

          {mappedPosts.map((post) => {
            const isFound = foundIds.includes(post.id);
            const isSpoilerHidden = Boolean(
              spoilerFreeMode &&
                post.isSpoiler &&
                !revealedSpoilerIds.includes(post.id)
            );
            const catMeta = getCategoryMeta(post.category);
            const position = toLeafletLatLng(post.mapX, post.mapY);

            return (
              <Marker
                key={post.id}
                position={position}
                icon={createCategoryMarkerIcon(post.category, isFound)}
                eventHandlers={{
                  click: () => onSelectPost(post.id),
                }}
              >
                <Tooltip
                  direction="top"
                  offset={[0, -18]}
                  opacity={1}
                  className="leonida-leaflet-tooltip"
                >
                  <div className="max-w-[230px]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
                      <span style={{ color: catMeta.color }}>
                        {catMeta.shortLabel}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-[#00f0ff]">{post.region}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-bold text-white">
                      {isSpoilerHidden
                        ? '⚠ Hallazgo con Spoiler (clic para ver)'
                        : post.title}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-300">
                      {post.upvotes} confirmados
                      {isFound ? ' · ✓ Encontrado' : ''}
                    </p>
                  </div>
                </Tooltip>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Category Color Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 bg-[#0d0b1a]/85 px-4 py-3 text-[11px] text-slate-300 sm:px-5">
        <span className="font-tech font-bold tracking-wider text-slate-400 uppercase">
          Leyenda:
        </span>
        {CATEGORIES.map((cat) => (
          <span key={cat.id} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: cat.color,
                boxShadow: `0 0 8px ${cat.color}`,
              }}
            />
            {cat.shortLabel}
          </span>
        ))}
      </div>
    </section>
  );
}
