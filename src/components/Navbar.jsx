import {
  Compass,
  Eye,
  EyeOff,
  LayoutGrid,
  Loader2,
  LogOut,
  Map as MapIcon,
  MessagesSquare,
  Plus,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { getExplorerRank } from '../constants/gameData';

function GoogleGIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.14-4.06 1.14-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
      />
    </svg>
  );
}

export default function Navbar({
  foundCount,
  totalCount,
  spoilerFreeMode,
  viewMode,
  onViewModeChange,
  onToggleSpoilerFree,
  onOpenCreateModal,
  authUser,
  isAdmin,
  isAuthLoading,
  onSignInWithGoogle,
  onSignOut,
}) {
  const progressPercent =
    totalCount > 0 ? Math.round((foundCount / totalCount) * 100) : 0;
  const rank = getExplorerRank(foundCount, totalCount);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0a14]/88 backdrop-blur-xl">
      {/* Subtle top neon accent hairline */}
      <div className="h-[2px] w-full bg-gradient-to-r from-[#ff2a85] via-[#ff7b00] to-[#00f0ff]" />

      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff2a85] via-[#ff7b00] to-[#00f0ff] p-[1.5px] shadow-[0_0_24px_rgba(255,42,133,0.45)] sm:h-11 sm:w-11">
              <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#0e0c1b]">
                <Compass className="h-5 w-5 text-[#00f0ff] sm:h-6 sm:w-6" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg font-black tracking-tight sm:text-2xl">
                  <span className="sunset-gradient-text">LEONIDA</span>{' '}
                  <span className="text-white">HUB</span>
                </h1>
                <span className="font-tech hidden rounded-md border border-[#00f0ff]/35 bg-[#00f0ff]/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-[#00f0ff] uppercase md:inline-block">
                  GTA VI DB
                </span>
              </div>
              <p className="hidden text-xs text-slate-400 sm:block">
                Foro comunitario y mapa interactivo de Leonida
              </p>
            </div>
          </div>

          {/* View Mode Switcher: Hallazgos / Mapa Interactivo / Comunidad */}
          <div
            role="tablist"
            aria-label="Cambiar vista"
            className="flex items-center rounded-xl border border-white/12 bg-[#120f24]/90 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'feed'}
              onClick={() => onViewModeChange('feed')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all sm:px-3 sm:text-sm ${
                viewMode === 'feed'
                  ? 'bg-gradient-to-r from-[#ff2a85]/85 to-[#ff7b00]/85 text-white shadow-[0_0_14px_rgba(255,42,133,0.4)]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Hallazgos</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'map'}
              onClick={() => onViewModeChange('map')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all sm:px-3 sm:text-sm ${
                viewMode === 'map'
                  ? 'bg-[#00f0ff]/20 text-[#80f7ff] shadow-[0_0_14px_rgba(0,240,255,0.28)] ring-1 ring-[#00f0ff]/50'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Mapa</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'community'}
              onClick={() => onViewModeChange('community')}
              className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition-all sm:px-3 sm:text-sm ${
                viewMode === 'community'
                  ? 'bg-[#ff2a85]/22 text-[#ff8bc0] shadow-[0_0_14px_rgba(255,42,133,0.3)] ring-1 ring-[#ff2a85]/50'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MessagesSquare className="h-3.5 w-3.5" />
              <span>Comunidad</span>
            </button>
          </div>

          {/* Right Controls: Spoiler Switch, Google Auth, Create CTA */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Global Spoiler-Free Switch */}
            <button
              type="button"
              onClick={onToggleSpoilerFree}
              role="switch"
              aria-checked={spoilerFreeMode}
              title="Activa o desactiva el difuminado automático de publicaciones con spoilers"
              className={`group flex cursor-pointer items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${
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
              <span className="hidden lg:inline">Sin Spoilers</span>
              <span
                className={`relative inline-flex h-4.5 w-8 items-center rounded-full transition-colors ${
                  spoilerFreeMode ? 'bg-[#00f0ff]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-[#0b0a14] transition-transform ${
                    spoilerFreeMode ? 'translate-x-4' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>

            {/* Google Auth Control */}
            {authUser ? (
              <div className="flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] py-1 pr-1.5 pl-2">
                {authUser.avatarUrl ? (
                  <img
                    src={authUser.avatarUrl}
                    alt={authUser.name}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-full border border-[#00f0ff]/50 object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#ff2a85] to-[#00f0ff] text-xs font-bold text-white uppercase">
                    {authUser.name.slice(0, 2)}
                  </span>
                )}
                <div className="hidden max-w-[125px] leading-tight sm:block">
                  <p className="truncate text-xs font-bold text-white">
                    {authUser.name}
                  </p>
                  {isAdmin && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#ff75b2]">
                      <ShieldCheck className="h-2.5 w-2.5" />
                      Admin
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  title="Cerrar sesión"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-500/20 hover:text-rose-300"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={isAuthLoading}
                onClick={onSignInWithGoogle}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-white transition-all hover:border-white/30 hover:bg-white/14 disabled:opacity-60"
              >
                {isAuthLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#00f0ff]" />
                ) : (
                  <GoogleGIcon />
                )}
                <span className="hidden sm:inline">Entrar con Google</span>
                <span className="sm:hidden">Google</span>
              </button>
            )}

            {/* Primary CTA */}
            <button
              type="button"
              onClick={onOpenCreateModal}
              className="sunset-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white sm:text-sm"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Nuevo Hallazgo</span>
            </button>
          </div>
        </div>

        {/* Player Completion Progress Bar */}
        <div className="mt-3 rounded-xl border border-white/8 bg-[#121024]/80 px-3.5 py-2">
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

          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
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
