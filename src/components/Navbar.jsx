import { Compass, Eye, EyeOff, Plus, Trophy } from 'lucide-react';
import { getExplorerRank } from '../constants/gameData';

export default function Navbar({
  foundCount,
  totalCount,
  spoilerFreeMode,
  onToggleSpoilerFree,
  onOpenCreateModal,
}) {
  const progressPercent =
    totalCount > 0 ? Math.round((foundCount / totalCount) * 100) : 0;
  const rank = getExplorerRank(foundCount, totalCount);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0a14]/85 backdrop-blur-xl">
      {/* Subtle top neon accent hairline */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#ff2a85] via-[#ff7b00] to-[#00f0ff]" />

      <div className="mx-auto max-w-7xl px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff2a85] via-[#ff7b00] to-[#00f0ff] p-[1.5px] shadow-[0_0_24px_rgba(255,42,133,0.45)]">
              <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#0e0c1b]">
                <Compass className="h-6 w-6 text-[#00f0ff]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-black tracking-tight sm:text-2xl">
                  <span className="sunset-gradient-text">LEONIDA</span>{' '}
                  <span className="text-white">HUB</span>
                </h1>
                <span className="font-tech hidden rounded-md border border-[#00f0ff]/35 bg-[#00f0ff]/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-[#00f0ff] uppercase sm:inline-block">
                  GTA VI DB
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Foro comunitario de ubicaciones, botines y secretos
              </p>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Global Spoiler-Free Switch */}
            <button
              type="button"
              onClick={onToggleSpoilerFree}
              role="switch"
              aria-checked={spoilerFreeMode}
              title="Activa o desactiva el difuminado automático de publicaciones con spoilers"
              className={`group flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all sm:text-sm ${
                spoilerFreeMode
                  ? 'border-[#00f0ff]/50 bg-[#00f0ff]/12 text-[#80f7ff] shadow-[0_0_16px_rgba(0,240,255,0.2)]'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {spoilerFreeMode ? (
                <EyeOff className="h-4 w-4 text-[#00f0ff]" />
              ) : (
                <Eye className="h-4 w-4 text-slate-400" />
              )}
              <span className="hidden sm:inline">Modo Sin Spoilers</span>
              <span className="sm:hidden">Sin Spoilers</span>
              <span
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  spoilerFreeMode ? 'bg-[#00f0ff]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#0b0a14] transition-transform ${
                    spoilerFreeMode ? 'translate-x-4.5' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="sunset-btn flex cursor-pointer items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-white sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Nuevo Hallazgo</span>
            </button>
          </div>
        </div>

        {/* Player Completion Progress Bar */}
        <div className="mt-3.5 rounded-xl border border-white/8 bg-[#121024]/80 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-[#ff7b00]" />
              <span className="font-semibold text-slate-200">
                Progreso en Leonida:
              </span>
              <span className="font-tech font-bold text-[#00f0ff]">
                {foundCount} / {totalCount} hallazgos encontrados
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="rounded-full border border-[#ff2a85]/35 bg-[#ff2a85]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#ff70ae]">
                {rank}
              </span>
              <span className="font-tech text-xs font-bold text-white">
                {progressPercent}%
              </span>
            </div>
          </div>

          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/8">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#ff2a85] via-[#ff7b00] to-[#00f0ff] shadow-[0_0_12px_rgba(0,240,255,0.65)] transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
