import { useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  Flame,
  Loader2,
  MapPin,
  MessageSquare,
  Trash2,
  User,
} from 'lucide-react';
import { getCategoryMeta, getDifficultyMeta } from '../constants/gameData';
import { formatRelativeDate } from '../utils/dateUtils';
import { createLeonidaPlaceholder } from '../utils/imageUtils';

export default function PostCard({
  post,
  isUpvoted,
  isUpvoting,
  isFound,
  isAdmin,
  isDeleting,
  isSpoilerBlurred,
  onRevealSpoiler,
  onToggleUpvote,
  onToggleFound,
  onDeletePost,
  onOpenDetail,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const categoryMeta = getCategoryMeta(post.category);
  const difficultyMeta = getDifficultyMeta(post.difficulty);
  const commentCount = post.commentCount ?? post.comments?.length ?? 0;
  const imageSrc =
    post.imageUrl ||
    createLeonidaPlaceholder(post.title, post.region, categoryMeta.color);

  return (
    <article
      onClick={() => onOpenDetail(post.id)}
      className={`glass-card group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl ${
        isFound ? 'ring-1 ring-emerald-400/40' : ''
      }`}
    >
      {/* Image Header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#120e24]">
        <img
          src={imageSrc}
          alt={post.title}
          loading="lazy"
          className={`h-full w-full object-cover transition-all duration-500 ${
            isSpoilerBlurred
              ? 'scale-110 blur-xl brightness-50'
              : 'group-hover:scale-105'
          }`}
        />

        {/* Gradient vignette */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e0c1c] via-[#0e0c1c]/20 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 right-3 left-3 flex flex-wrap items-start justify-between gap-2">
          <span
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold tracking-wide backdrop-blur-md ${categoryMeta.badgeClass}`}
          >
            {categoryMeta.label}
          </span>

          <div className="flex items-center gap-1.5">
            {post.isSpoiler && (
              <span className="flex items-center gap-1 rounded-lg border border-[#ff2a85]/50 bg-[#ff2a85]/25 px-2 py-1 text-[10px] font-bold tracking-wider text-[#ff9ec8] uppercase backdrop-blur-md">
                <AlertTriangle className="h-3 w-3" />
                Spoiler
              </span>
            )}
            {isFound && (
              <span className="flex items-center gap-1 rounded-lg border border-emerald-400/50 bg-emerald-500/25 px-2 py-1 text-[10px] font-bold tracking-wider text-emerald-200 uppercase backdrop-blur-md">
                <CheckCircle2 className="h-3 w-3" />
                Encontrado
              </span>
            )}
            {isAdmin && post.reports > 0 && (
              <span className="flex items-center gap-1 rounded-lg border border-rose-500/60 bg-rose-600/35 px-2 py-1 text-[10px] font-bold tracking-wider text-rose-100 uppercase backdrop-blur-md">
                <Flag className="h-3 w-3" />
                {post.reports} {post.reports === 1 ? 'reporte' : 'reportes'}
              </span>
            )}
          </div>
        </div>

        {/* Bottom Region & Difficulty pills */}
        <div className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0b0a14]/75 px-2.5 py-1 text-xs font-semibold text-slate-100 backdrop-blur-md">
            <MapPin className="h-3.5 w-3.5 text-[#00f0ff]" />
            {post.region}
          </span>

          <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold backdrop-blur-md ${difficultyMeta.badgeClass}`}
          >
            <Flame className="h-3 w-3" />
            {difficultyMeta.label}
          </span>
        </div>

        {/* Spoiler Blur Overlay */}
        {isSpoilerBlurred && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#0b0a14]/55 p-4 text-center backdrop-blur-sm"
          >
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full border border-[#ff2a85]/50 bg-[#ff2a85]/20 text-[#ff66a8]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <p className="font-display text-sm font-bold text-white">
              Hallazgo con Spoilers
            </p>
            <p className="mt-0.5 text-xs text-slate-300">
              Oculto por el Modo Sin Spoilers
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRevealSpoiler(post.id);
              }}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#00f0ff]/60 bg-[#00f0ff]/18 px-3.5 py-1.5 text-xs font-bold text-[#8cf8ff] shadow-[0_0_16px_rgba(0,240,255,0.28)] transition-all hover:bg-[#00f0ff]/30 hover:text-white"
            >
              <Eye className="h-3.5 w-3.5" />
              Mostrar
            </button>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <div
          className={`transition-all duration-300 ${
            isSpoilerBlurred ? 'select-none blur-md opacity-60' : ''
          }`}
        >
          <h3 className="font-display line-clamp-2 text-lg leading-snug font-bold text-white transition-colors group-hover:text-[#ff75b2]">
            {post.title}
          </h3>

          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-300/90">
            {post.description}
          </p>
        </div>

        {/* Author & Date */}
        <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3 text-xs text-slate-400">
          <div className="flex items-center gap-1.5 truncate">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ff2a85]/40 to-[#00f0ff]/40 text-[10px] font-bold text-white">
              <User className="h-3 w-3" />
            </span>
            <span className="truncate font-medium text-slate-300">
              {post.author}
            </span>
          </div>
          <span className="flex shrink-0 items-center gap-1">
            <Clock className="h-3 w-3 text-slate-500" />
            {formatRelativeDate(post.createdAt)}
          </span>
        </div>

        {/* Action Buttons */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-3 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2">
            {/* Confirmado (Upvote) */}
            <button
              type="button"
              disabled={isUpvoting}
              onClick={() => onToggleUpvote(post.id)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-all disabled:cursor-wait disabled:opacity-65 ${
                isUpvoted
                  ? 'border-[#00f0ff]/60 bg-[#00f0ff]/18 text-[#75f6ff] shadow-[0_0_12px_rgba(0,240,255,0.25)]'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-[#00f0ff]/40 hover:text-white'
              }`}
              title="Validar que este hallazgo es real"
            >
              {isUpvoting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <BadgeCheck className="h-3.5 w-3.5" />
              )}
              <span>Confirmado</span>
              <span className="font-tech rounded-md bg-black/30 px-1.5 py-0.5 text-[11px]">
                {post.upvotes}
              </span>
            </button>

            {/* Comments Count */}
            <button
              type="button"
              onClick={() => onOpenDetail(post.id)}
              className="flex cursor-pointer items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-white/25 hover:text-white"
              title="Ver comentarios"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#ff7b00]" />
              <span className="font-tech">{commentCount}</span>
            </button>
          </div>

          {/* Ya lo encontré */}
          <button
            type="button"
            onClick={() => onToggleFound(post.id)}
            className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-all ${
              isFound
                ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                : 'border-white/10 bg-white/5 text-slate-300 hover:border-emerald-400/40 hover:text-emerald-200'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{isFound ? 'Encontrado' : 'Ya lo encontré'}</span>
          </button>
        </div>

        {/* Admin Moderation Bar */}
        {isAdmin && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-3 flex items-center justify-between gap-2 border-t border-rose-500/20 pt-2.5 text-xs"
          >
            <span className="text-[11px] font-semibold text-rose-300/90">
              Moderación Admin
            </span>
            {confirmDelete ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setConfirmDelete(false)}
                  className="cursor-pointer rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[11px] text-slate-300 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onDeletePost(post.id)}
                  className="flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/70 bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-500 disabled:opacity-60"
                >
                  {isDeleting ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Trash2 className="h-3 w-3" />
                  )}
                  <span>Confirmar</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/35 bg-rose-500/12 px-2.5 py-1 text-[11px] font-semibold text-rose-300 transition-colors hover:border-rose-500/70 hover:bg-rose-500/25 hover:text-white"
              >
                <Trash2 className="h-3 w-3" />
                <span>Eliminar publicación</span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
