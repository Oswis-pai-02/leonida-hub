import {
  ArrowUpDown,
  CheckCircle2,
  Flag,
  MapPin,
  RotateCcw,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { CATEGORIES, REGIONS } from '../constants/gameData';

export default function FilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedRegion,
  onRegionChange,
  sortBy,
  onSortChange,
  onlyUnfound,
  onToggleOnlyUnfound,
  isAdmin,
  onlyReported,
  reportedCount,
  onToggleOnlyReported,
  resultCount,
  totalCount,
  onResetFilters,
}) {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'ALL' ||
    selectedRegion !== 'ALL' ||
    onlyUnfound ||
    onlyReported;

  return (
    <section className="glass-panel rounded-2xl p-4 sm:p-5">
      {/* Top Row: Search + Region + Sort */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        {/* Search Bar */}
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar ubicaciones, autos, armas, Easter Eggs..."
            className="w-full rounded-xl border border-white/10 bg-[#0b0a14]/85 py-2.5 pr-9 pl-10 text-sm text-white placeholder-slate-400 transition-colors focus:border-[#00f0ff]/60 focus:ring-2 focus:ring-[#00f0ff]/20 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Region Filter */}
        <div className="relative md:col-span-3">
          <MapPin className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#ff7b00]" />
          <select
            value={selectedRegion}
            onChange={(e) => onRegionChange(e.target.value)}
            aria-label="Filtrar por región de Leonida"
            className="w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#0b0a14]/85 py-2.5 pr-8 pl-10 text-sm font-medium text-slate-100 transition-colors focus:border-[#ff7b00]/60 focus:ring-2 focus:ring-[#ff7b00]/20 focus:outline-none"
          >
            <option value="ALL">Todas las regiones</option>
            {REGIONS.map((region) => (
              <option key={region.id} value={region.id}>
                {region.label} — {region.vibe}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Selector */}
        <div className="relative md:col-span-2">
          <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#ff2a85]" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Ordenar publicaciones"
            className="w-full cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#0b0a14]/85 py-2.5 pr-7 pl-9 text-sm font-medium text-slate-100 transition-colors focus:border-[#ff2a85]/60 focus:ring-2 focus:ring-[#ff2a85]/20 focus:outline-none"
          >
            <option value="upvotes">Más confirmados</option>
            <option value="recent">Más recientes</option>
            <option value="comments">Más comentados</option>
          </select>
        </div>

        {/* Pending Only Toggle */}
        <div className="md:col-span-2">
          <button
            type="button"
            onClick={onToggleOnlyUnfound}
            className={`flex h-full w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
              onlyUnfound
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                : 'border-white/10 bg-[#0b0a14]/75 text-slate-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Solo pendientes</span>
          </button>
        </div>
      </div>

      {/* Category Pills Row */}
      <div className="mt-4 flex flex-wrap items-center gap-2 pb-1">
        <span className="mr-1 flex shrink-0 items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#00f0ff]" />
          Categorías:
        </span>

        <button
          type="button"
          onClick={() => onCategoryChange('ALL')}
          className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
            selectedCategory === 'ALL'
              ? 'border-[#00f0ff]/70 bg-[#00f0ff]/18 text-white shadow-[0_0_14px_rgba(0,240,255,0.28)]'
              : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
          }`}
        >
          Todas
        </button>

          {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() =>
                onCategoryChange(isActive ? 'ALL' : category.id)
              }
              className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                isActive
                  ? 'border-[#ff2a85]/80 bg-[#ff2a85]/22 text-white shadow-[0_0_14px_rgba(255,42,133,0.35)]'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {category.label}
            </button>
          );
        })}

        {isAdmin && (
          <button
            type="button"
            onClick={onToggleOnlyReported}
            className={`ml-auto flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
              onlyReported
                ? 'border-rose-500/80 bg-rose-500/25 text-white shadow-[0_0_16px_rgba(244,63,94,0.4)]'
                : 'border-rose-500/35 bg-rose-500/10 text-rose-300 hover:border-rose-500/60 hover:bg-rose-500/20'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Reportados</span>
            <span className="font-tech flex items-center gap-0.5 rounded-full bg-black/35 px-1.5 py-0.5 text-[10px]">
              <Flag className="h-2.5 w-2.5" />
              {reportedCount}
            </span>
          </button>
        )}
      </div>

      {/* Quick Region Chips + Result Counter */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-slate-400">Regiones:</span>
          {REGIONS.map((region) => {
            const active = selectedRegion === region.id;
            return (
              <button
                key={region.id}
                type="button"
                onClick={() =>
                  onRegionChange(active ? 'ALL' : region.id)
                }
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all ${
                  active
                    ? 'border-[#ff7b00]/70 bg-[#ff7b00]/20 text-[#ffb56b]'
                    : 'border-white/8 bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200'
                }`}
              >
                {region.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-tech text-slate-400">
            Mostrando{' '}
            <strong className="text-white">{resultCount}</strong> de{' '}
            <strong className="text-slate-200">{totalCount}</strong>
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-[#00f0ff] transition-colors hover:border-[#00f0ff]/40 hover:bg-[#00f0ff]/10"
            >
              <RotateCcw className="h-3 w-3" />
              Limpiar filtros
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
