import { useRef, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Banknote,
  Car,
  CheckCircle2,
  Compass,
  Crosshair,
  Gem,
  Landmark,
  MapPin,
  Move,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import LeonidaMapSvg from './LeonidaMapSvg';
import { CATEGORIES, REGIONS, getCategoryMeta } from '../constants/gameData';

function CategoryPinIcon({ category, className = 'h-3.5 w-3.5' }) {
  switch (category) {
    case 'Bancos y Robos':
      return <Landmark className={className} />;
    case 'Joyerías y Cajas Fuertes':
      return <Gem className={className} />;
    case 'Dinero y Cajeros':
      return <Banknote className={className} />;
    case 'Autos Raros':
      return <Car className={className} />;
    case 'Misiones Secundarias':
      return <Compass className={className} />;
    case 'Armas Únicas':
      return <Crosshair className={className} />;
    case 'Easter Eggs':
      return <Sparkles className={className} />;
    default:
      return <MapPin className={className} />;
  }
}

export default function InteractiveMapView({
  posts,
  foundIds,
  spoilerFreeMode,
  revealedSpoilerIds,
  onSelectPost,
}) {
  const viewportRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const [hoveredPostId, setHoveredPostId] = useState(null);

  const mappedPosts = posts.filter(
    (p) =>
      typeof p.mapX === 'number' &&
      typeof p.mapY === 'number' &&
      !Number.isNaN(p.mapX) &&
      !Number.isNaN(p.mapY)
  );

  const clampZoom = (next) => Math.min(3.2, Math.max(1, Number(next.toFixed(2))));

  const handleZoomIn = () => setZoom((z) => clampZoom(z + 0.35));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = clampZoom(z - 0.35);
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleFocusRegion = (region) => {
    const targetZoom = 1.9;
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) {
      setZoom(targetZoom);
      return;
    }
    const offsetX = ((50 - region.mapPos.x) / 100) * rect.width * targetZoom;
    const offsetY = ((50 - region.mapPos.y) / 100) * rect.height * targetZoom;
    setZoom(targetZoom);
    setPan({ x: offsetX * 0.75, y: offsetY * 0.75 });
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setZoom((z) => {
      const next = clampZoom(z + delta);
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const maxPan = 280 * zoom;
    setPan({
      x: Math.max(-maxPan, Math.min(maxPan, dragStartRef.current.panX + dx)),
      y: Math.max(-maxPan, Math.min(maxPan, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => setIsDragging(false);

  const hoveredPost = mappedPosts.find((p) => p.id === hoveredPostId) || null;
  const isHoveredBlurred = Boolean(
    hoveredPost &&
      spoilerFreeMode &&
      hoveredPost.isSpoiler &&
      !revealedSpoilerIds.includes(hoveredPost.id)
  );

  return (
    <section className="glass-panel overflow-hidden rounded-3xl border border-white/12">
      {/* Map Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d0b1a]/80 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-tech inline-flex items-center gap-1.5 rounded-lg border border-[#00f0ff]/35 bg-[#00f0ff]/10 px-2.5 py-1 text-xs font-bold text-[#75f6ff]">
            <MapPin className="h-3.5 w-3.5" />
            {mappedPosts.length} hallazgos en el mapa
          </span>
          <span className="hidden items-center gap-1 text-xs text-slate-400 sm:inline-flex">
            <Move className="h-3.5 w-3.5" />
            Arrastra para explorar · Rueda para zoom
          </span>
        </div>

        {/* Quick Region Jump Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          {REGIONS.map((region) => (
            <button
              key={region.id}
              type="button"
              onClick={() => handleFocusRegion(region)}
              className="cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:border-[#00f0ff]/45 hover:bg-[#00f0ff]/12 hover:text-white"
            >
              {region.label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Viewport */}
      <div
        ref={viewportRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className={`relative aspect-[16/10] min-h-[420px] w-full overflow-hidden bg-[#06050e] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Zoom Controls */}
        <div className="absolute top-3 right-3 z-30 flex flex-col gap-1.5 rounded-2xl border border-white/15 bg-[#0b0a14]/85 p-1.5 backdrop-blur-md">
          <button
            type="button"
            onClick={handleZoomIn}
            title="Acercar"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-slate-200 transition-colors hover:bg-[#00f0ff]/20 hover:text-[#00f0ff]"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <span className="font-tech text-center text-[10px] font-bold text-slate-300">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomOut}
            title="Alejar"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-slate-200 transition-colors hover:bg-[#00f0ff]/20 hover:text-[#00f0ff]"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <div className="my-0.5 h-px bg-white/10" />
          <button
            type="button"
            onClick={handleResetView}
            title="Restablecer vista"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-slate-300 transition-colors hover:bg-[#ff2a85]/20 hover:text-[#ff66a8]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Transformable Map + Pins Layer */}
        <div
          className="relative h-full w-full origin-center transition-transform duration-150 ease-out"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          <LeonidaMapSvg />

          {/* Luminous Pins */}
          {mappedPosts.map((post) => {
            const cat = getCategoryMeta(post.category);
            const isFound = foundIds.includes(post.id);
            const isHovered = hoveredPostId === post.id;

            return (
              <button
                key={post.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectPost(post.id);
                }}
                onMouseEnter={() => setHoveredPostId(post.id)}
                onMouseLeave={() => setHoveredPostId(null)}
                style={{
                  left: `${post.mapX}%`,
                  top: `${post.mapY}%`,
                  transform: `translate(-50%, -50%) scale(${1 / Math.sqrt(zoom)})`,
                }}
                aria-label={`${post.title} (${post.region})`}
                className="group absolute z-20 cursor-pointer focus:outline-none"
              >
                {/* Pulse Halo */}
                <span
                  className="absolute inset-0 -m-1.5 rounded-full opacity-45 blur-xs transition-transform group-hover:scale-125"
                  style={{ backgroundColor: cat.color }}
                />

                {/* Core Pin */}
                <span
                  className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 text-white shadow-lg transition-transform ${
                    isHovered ? 'scale-125' : 'group-hover:scale-115'
                  }`}
                  style={{
                    backgroundColor: '#0e0b1f',
                    borderColor: isFound ? '#34d399' : cat.color,
                    boxShadow: `0 0 16px ${isFound ? '#34d399' : cat.color}`,
                  }}
                >
                  <span style={{ color: isFound ? '#34d399' : cat.color }}>
                    <CategoryPinIcon category={post.category} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Floating Hover Preview Card */}
        {hoveredPost && (
          <div className="pointer-events-none absolute right-4 bottom-4 left-4 z-30 mx-auto max-w-md rounded-2xl border border-white/15 bg-[#0e0b1f]/95 p-3 shadow-[0_16px_44px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:right-auto sm:left-4">
            <div className="flex items-center gap-3">
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#141029]">
                {hoveredPost.imageUrl && (
                  <img
                    src={hoveredPost.imageUrl}
                    alt={hoveredPost.title}
                    className={`h-full w-full object-cover ${
                      isHoveredBlurred ? 'blur-md brightness-50' : ''
                    }`}
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${
                      getCategoryMeta(hoveredPost.category).badgeClass
                    }`}
                  >
                    {getCategoryMeta(hoveredPost.category).shortLabel}
                  </span>
                  <span className="text-[11px] font-semibold text-[#00f0ff]">
                    {hoveredPost.region}
                  </span>
                  {foundIds.includes(hoveredPost.id) && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Encontrado
                    </span>
                  )}
                </div>

                {isHoveredBlurred ? (
                  <p className="mt-1 flex items-center gap-1 text-xs font-bold text-[#ff75b2]">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Hallazgo con Spoiler (clic para ver)
                  </p>
                ) : (
                  <p className="font-display mt-1 truncate text-sm font-bold text-white">
                    {hoveredPost.title}
                  </p>
                )}

                <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <BadgeCheck className="h-3 w-3 text-[#00f0ff]" />
                    {hoveredPost.upvotes} confirmados
                  </span>
                  <span>Clic en el pin para abrir</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Category Color Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 bg-[#0d0b1a]/80 px-4 py-3 text-[11px] text-slate-300 sm:px-5">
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
