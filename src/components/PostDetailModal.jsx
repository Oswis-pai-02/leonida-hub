import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  Flag,
  Flame,
  Loader2,
  MapPin,
  MessageSquare,
  RefreshCw,
  Send,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  getCategoryMeta,
  getDifficultyMeta,
  getRegionMeta,
} from '../constants/gameData';
import { formatRelativeDate } from '../utils/dateUtils';
import { createLeonidaPlaceholder } from '../utils/imageUtils';
import { postsRepository } from '../services/postsRepository';

export default function PostDetailModal({
  post,
  authUser,
  isAdmin,
  isUpvoted,
  isUpvoting,
  isFound,
  isReported,
  isReporting,
  isDeleting,
  isSpoilerBlurred,
  defaultAuthorName,
  onSignInWithGoogle,
  onRevealSpoiler,
  onToggleUpvote,
  onToggleFound,
  onReportPost,
  onDeletePost,
  onCommentAdded,
  onAuthorSaved,
  onClose,
}) {
  const [comments, setComments] = useState([]);
  const [isLoadingComments, setIsLoadingComments] = useState(true);
  const [commentsError, setCommentsError] = useState('');
  const [showReportConfirm, setShowReportConfirm] = useState(false);
  const [reportReason, setReportReason] = useState('Spoiler sin etiqueta');
  const [reportError, setReportError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [commentAuthor, setCommentAuthor] = useState(
    authUser?.name || defaultAuthorName || ''
  );
  const [commentText, setCommentText] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const loadComments = useCallback(async () => {
    if (!post?.id) return;
    setIsLoadingComments(true);
    setCommentsError('');
    try {
      const data = await postsRepository.fetchComments(post.id);
      setComments(data);
    } catch (err) {
      setCommentsError(
        err?.message || 'No se pudieron cargar los comentarios desde Supabase.'
      );
    } finally {
      setIsLoadingComments(false);
    }
  }, [post?.id]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!post) return null;

  const categoryMeta = getCategoryMeta(post.category);
  const difficultyMeta = getDifficultyMeta(post.difficulty);
  const regionMeta = getRegionMeta(post.region);
  const imageSrc =
    post.imageUrl ||
    createLeonidaPlaceholder(post.title, post.region, categoryMeta.color);

  const instructionLines = (post.instructions || post.description || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!authUser || !commentText.trim() || isSubmittingComment) return;

    setSubmitError('');
    setIsSubmittingComment(true);

    try {
      const authorToUse = authUser.name || 'Explorador_VC';
      const newComment = await postsRepository.addComment(post.id, {
        author: authorToUse,
        authorAvatar: authUser.avatarUrl || '',
        userId: authUser.id,
        text: commentText.trim(),
      });
      setComments((prev) => [...prev, newComment]);
      setCommentText('');
      onAuthorSaved?.(authorToUse);
      onCommentAdded?.(post.id);
    } catch (err) {
      setSubmitError(
        err?.message || 'No se pudo guardar tu comentario en Supabase.'
      );
    } finally {
      setIsSubmittingComment(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#06050c]/85 p-3 backdrop-blur-md sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        className="glass-panel relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_40px_rgba(255,42,133,0.16)]"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar detalle"
          className="absolute top-4 right-4 z-30 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#0b0a14]/80 text-slate-200 backdrop-blur-md transition-colors hover:border-[#ff2a85]/60 hover:bg-[#ff2a85]/20 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto">
          {/* Hero Image */}
          <div className="relative aspect-[16/9] max-h-[420px] w-full overflow-hidden bg-[#120e24]">
            <img
              src={imageSrc}
              alt={post.title}
              className={`h-full w-full object-cover transition-all duration-500 ${
                isSpoilerBlurred ? 'scale-110 blur-2xl brightness-50' : ''
              }`}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100e20] via-[#100e20]/30 to-transparent" />

            {/* Badges on image */}
            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 pr-14">
              <span
                className={`rounded-lg border px-3 py-1 text-xs font-bold backdrop-blur-md ${categoryMeta.badgeClass}`}
              >
                {categoryMeta.label}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold backdrop-blur-md ${difficultyMeta.badgeClass}`}
              >
                <Flame className="h-3.5 w-3.5" />
                {difficultyMeta.label}
              </span>
              {post.isSpoiler && (
                <span className="inline-flex items-center gap-1 rounded-lg border border-[#ff2a85]/50 bg-[#ff2a85]/25 px-2.5 py-1 text-xs font-bold text-[#ff9ec8] backdrop-blur-md">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Contiene Spoilers
                </span>
              )}
            </div>

            {/* Spoiler reveal overlay */}
            {isSpoilerBlurred && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0b0a14]/65 p-6 text-center backdrop-blur-sm">
                <AlertTriangle className="mb-2 h-9 w-9 text-[#ff2a85]" />
                <p className="font-display text-lg font-bold text-white">
                  Esta publicación contiene spoilers de Leonida
                </p>
                <p className="mt-1 max-w-md text-sm text-slate-300">
                  Haz clic en el botón para revelar la imagen y las instrucciones completas.
                </p>
                <button
                  type="button"
                  onClick={() => onRevealSpoiler(post.id)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#00f0ff]/60 bg-[#00f0ff]/20 px-5 py-2.5 text-sm font-bold text-[#8cf8ff] shadow-[0_0_20px_rgba(0,240,255,0.3)] transition-all hover:bg-[#00f0ff]/35 hover:text-white"
                >
                  <Eye className="h-4 w-4" />
                  Mostrar Spoiler
                </button>
              </div>
            )}
          </div>

          {/* Body Details */}
          <div className="p-5 sm:p-7">
            <div
              className={isSpoilerBlurred ? 'select-none blur-md opacity-50' : ''}
            >
              <h2
                id="detail-modal-title"
                className="font-display text-2xl leading-tight font-extrabold text-white sm:text-3xl"
              >
                {post.title}
              </h2>

              {/* Metadata Strip */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-2xl border border-white/10 bg-[#0b0a14]/70 p-3.5 text-xs sm:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#00f0ff]/12 text-[#00f0ff]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-wider text-slate-400 uppercase">
                      Región ({regionMeta.zoneCode})
                    </p>
                    <p className="truncate font-semibold text-white">
                      {post.region}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff7b00]/12 text-[#ff7b00]">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-wider text-slate-400 uppercase">
                      Ubicación / Referencia
                    </p>
                    <p className="truncate font-semibold text-white">
                      {post.coordinates || `${post.region} · Zona abierta`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff2a85]/12 text-[#ff5ca3]">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] tracking-wider text-slate-400 uppercase">
                      Reportado por
                    </p>
                    <p className="truncate font-semibold text-white">
                      {post.author}{' '}
                      <span className="font-normal text-slate-400">
                        · {formatRelativeDate(post.createdAt)}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mt-5">
                <h3 className="font-tech text-xs font-bold tracking-widest text-[#00f0ff] uppercase">
                  Resumen del Hallazgo
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-200 sm:text-base">
                  {post.description}
                </p>
              </div>

              {/* Step-by-step Instructions */}
              <div className="mt-5 rounded-2xl border border-[#ff2a85]/20 bg-gradient-to-br from-[#ff2a85]/[0.07] via-[#131026]/80 to-[#00f0ff]/[0.06] p-4 sm:p-5">
                <h3 className="font-tech text-xs font-bold tracking-widest text-[#ff75b2] uppercase">
                  Guía e Instrucciones Completas
                </h3>
                <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-200">
                  {instructionLines.map((line, index) => (
                    <p key={index} className="whitespace-pre-line">
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Validation & Progress Bar */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-white/10 py-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isUpvoting}
                  onClick={() => onToggleUpvote(post.id)}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all disabled:cursor-wait disabled:opacity-65 ${
                    isUpvoted
                      ? 'border-[#00f0ff]/70 bg-[#00f0ff]/20 text-[#80f7ff] shadow-[0_0_18px_rgba(0,240,255,0.28)]'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:border-[#00f0ff]/50 hover:text-white'
                  }`}
                >
                  {isUpvoting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <BadgeCheck className="h-4 w-4" />
                  )}
                  <span>{isUpvoted ? 'Confirmado por ti' : 'Confirmado'}</span>
                  <span className="font-tech rounded-md bg-black/35 px-2 py-0.5 text-xs">
                    {post.upvotes}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFound(post.id)}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all ${
                    isFound
                      ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-300 shadow-[0_0_18px_rgba(16,185,129,0.28)]'
                      : 'border-white/15 bg-white/5 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-200'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    {isFound ? '¡Ya lo encontraste!' : 'Marcar "Ya lo encontré"'}
                  </span>
                </button>
              </div>

      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                <MessageSquare className="h-4 w-4 text-[#ff7b00]" />
                {isLoadingComments
                  ? 'Cargando comentarios...'
                  : `${comments.length} comentarios`}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                {isAdmin && post.reports > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-xl border border-rose-500/45 bg-rose-500/15 px-2.5 py-1.5 text-xs font-bold text-rose-200">
                    <Flag className="h-3.5 w-3.5" />
                    {post.reports} {post.reports === 1 ? 'reporte' : 'reportes'}
                  </span>
                )}

                {isReported ? (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
                    <Flag className="h-3.5 w-3.5" />
                    Reportado
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setReportError('');
                      setShowReportConfirm((prev) => !prev);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                    title="Reportar spam o spoiler sin etiqueta"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span>Reportar</span>
                  </button>
                )}

                {isAdmin &&
                  (confirmDelete ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmDelete(false)}
                        className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => onDeletePost(post.id)}
                        className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/70 bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-60"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        <span>Sí, eliminar</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/12 px-3 py-1.5 text-xs font-bold text-rose-300 transition-colors hover:border-rose-500/70 hover:bg-rose-500/25 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Eliminar publicación</span>
                    </button>
                  ))}
              </div>
            </div>

            {/* Discreet Inline Report Confirmation */}
            {showReportConfirm && !isReported && (
              <div className="mt-3 rounded-2xl border border-rose-500/35 bg-rose-500/[0.08] p-3.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-rose-200">
                      Motivo del reporte:
                    </span>
                    {['Spoiler sin etiqueta', 'Spam / Contenido falso'].map(
                      (reason) => (
                        <button
                          key={reason}
                          type="button"
                          onClick={() => setReportReason(reason)}
                          className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            reportReason === reason
                              ? 'border-rose-400/60 bg-rose-500/25 text-white'
                              : 'border-white/10 bg-black/25 text-slate-300 hover:border-white/25'
                          }`}
                        >
                          {reason}
                        </button>
                      )
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isReporting}
                      onClick={() => setShowReportConfirm(false)}
                      className="cursor-pointer rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-300 hover:text-white"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={isReporting}
                      onClick={async () => {
                        setReportError('');
                        try {
                          await onReportPost(post.id, reportReason);
                          setShowReportConfirm(false);
                        } catch (err) {
                          setReportError(
                            err?.message || 'No se pudo enviar el reporte.'
                          );
                        }
                      }}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-500/60 bg-rose-600/80 px-3 py-1 text-[11px] font-bold text-white transition-colors hover:bg-rose-600 disabled:opacity-60"
                    >
                      {isReporting && (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      )}
                      <span>Confirmar reporte</span>
                    </button>
                  </div>
                </div>
                {reportError && (
                  <p className="mt-2 text-[11px] text-rose-300">{reportError}</p>
                )}
              </div>
            )}

            {/* Comments Section */}
            <div className="mt-6">
              <h3 className="font-display flex items-center gap-2 text-lg font-bold text-white">
                <MessageSquare className="h-5 w-5 text-[#ff7b00]" />
                Comentarios y Consejos
              </h3>

              {/* Add Comment Form OR Google Auth Banner */}
              {!authUser ? (
                <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#00f0ff]/30 bg-gradient-to-r from-[#00f0ff]/[0.08] via-[#120f26]/85 to-[#ff2a85]/[0.08] p-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-bold text-white">
                      Inicia sesión con Google para comentar o aportar ubicaciones
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Puedes leer todos los comentarios libremente o entrar con tu cuenta para participar.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSignInWithGoogle}
                    className="sunset-btn shrink-0 cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-white sm:text-sm"
                  >
                    Entrar con Google
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmitComment}
                  className="mt-4 rounded-2xl border border-white/10 bg-[#0b0a14]/75 p-4"
                >
                  {submitError && (
                    <div className="mb-3 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="mb-2.5 flex items-center gap-2 text-xs text-slate-300">
                    {authUser.avatarUrl ? (
                      <img
                        src={authUser.avatarUrl}
                        alt={authUser.name}
                        referrerPolicy="no-referrer"
                        className="h-6 w-6 rounded-full border border-[#00f0ff]/50 object-cover"
                      />
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#ff2a85] to-[#00f0ff] text-[10px] font-bold text-white uppercase">
                        {authUser.name.slice(0, 2)}
                      </span>
                    )}
                    <span>
                      Comentando como{' '}
                      <strong className="text-white">{authUser.name}</strong>
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      disabled={isSubmittingComment}
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Aporta un consejo o confirma si sigue funcionando..."
                      required
                      className="w-full rounded-xl border border-white/10 bg-[#141126] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#ff2a85]/60 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSubmittingComment}
                      className="sunset-btn flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white disabled:cursor-wait disabled:opacity-65 sm:text-sm"
                    >
                      {isSubmittingComment ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span className="hidden sm:inline">
                        {isSubmittingComment ? 'Enviando...' : 'Responder'}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {/* Comments List */}
              <div className="mt-4 space-y-3">
                {isLoadingComments ? (
                  <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-white/8 bg-white/[0.02] p-8 text-sm text-slate-400">
                    <Loader2 className="h-5 w-5 animate-spin text-[#00f0ff]" />
                    <span>Cargando comentarios desde Supabase...</span>
                  </div>
                ) : commentsError ? (
                  <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 p-4 text-xs text-rose-200 sm:flex-row">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                      <span>{commentsError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={loadComments}
                      className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/20 px-3 py-1.5 font-semibold text-white hover:bg-rose-500/30"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Reintentar
                    </button>
                  </div>
                ) : comments.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] p-6 text-center text-sm text-slate-400">
                    Todavía no hay comentarios. ¡Sé el primero en compartir un tip sobre este hallazgo!
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="rounded-2xl border border-white/8 bg-white/[0.03] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {comment.authorAvatar ? (
                            <img
                              src={comment.authorAvatar}
                              alt={comment.author}
                              referrerPolicy="no-referrer"
                              className="h-7 w-7 rounded-full border border-[#00f0ff]/40 object-cover"
                            />
                          ) : (
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#ff2a85]/50 to-[#ff7b00]/50 text-xs font-bold text-white uppercase">
                              {(comment.author || 'J').slice(0, 2)}
                            </span>
                          )}
                          <span className="text-sm font-bold text-white">
                            {comment.author}
                          </span>
                        </div>
                        <span className="flex items-center gap-1 text-xs text-slate-400">
                          <Clock className="h-3 w-3" />
                          {formatRelativeDate(comment.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 pl-9 text-sm leading-relaxed text-slate-300">
                        {comment.text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
