import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Loader2,
  MessageCircle,
  MessageSquare,
  MessagesSquare,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  FORUM_TOPICS,
  communityRepository,
  getTopicMeta,
} from '../services/communityRepository';
import { formatRelativeDate } from '../utils/dateUtils';

function UserAvatar({ name, avatarUrl, size = 'sm' }) {
  const dim = size === 'md' ? 'h-8 w-8 text-xs' : 'h-6 w-6 text-[10px]';
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        className={`${dim} shrink-0 rounded-full border border-[#00f0ff]/40 object-cover`}
      />
    );
  }
  return (
    <span
      className={`${dim} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ff2a85]/60 to-[#00f0ff]/60 font-bold text-white uppercase`}
    >
      {(name || 'J').slice(0, 2)}
    </span>
  );
}

export default function CommunityHub({
  authUser,
  isAdmin,
  onSignInWithGoogle,
  onShowToast,
}) {
  // Mobile sub-tab: 'threads' | 'chat'
  const [mobilePanel, setMobilePanel] = useState('threads');

  // Threads state
  const [threads, setThreads] = useState([]);
  const [isLoadingThreads, setIsLoadingThreads] = useState(true);
  const [threadsError, setThreadsError] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('ALL');
  const [threadSearch, setThreadSearch] = useState('');

  // Create thread form
  const [showNewThread, setShowNewThread] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTopic, setNewTopic] = useState(FORUM_TOPICS[0].id);
  const [newBody, setNewBody] = useState('');
  const [isCreatingThread, setIsCreatingThread] = useState(false);

  // Active thread modal + replies
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [replies, setReplies] = useState([]);
  const [isLoadingReplies, setIsLoadingReplies] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);

  // Live Chat state
  const [chatMessages, setChatMessages] = useState([]);
  const [isLoadingChat, setIsLoadingChat] = useState(true);
  const [chatError, setChatError] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const chatBottomRef = useRef(null);

  const loadThreads = useCallback(async () => {
    setIsLoadingThreads(true);
    setThreadsError('');
    try {
      const data = await communityRepository.fetchThreads();
      setThreads(data);
    } catch (err) {
      setThreadsError(err?.message || 'No se pudieron cargar los hilos.');
    } finally {
      setIsLoadingThreads(false);
    }
  }, []);

  const loadChat = useCallback(async () => {
    setIsLoadingChat(true);
    setChatError('');
    try {
      const data = await communityRepository.fetchChatMessages(60);
      setChatMessages(data);
    } catch (err) {
      setChatError(err?.message || 'No se pudo cargar el chat en vivo.');
    } finally {
      setIsLoadingChat(false);
    }
  }, []);

  useEffect(() => {
    loadThreads();
    loadChat();

    const unsubscribe = communityRepository.subscribeToChat({
      onInsert: (msg) => {
        setChatMessages((prev) =>
          prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
        );
      },
      onDelete: (deletedId) => {
        setChatMessages((prev) => prev.filter((m) => m.id !== deletedId));
      },
    });

    return () => unsubscribe?.();
  }, [loadThreads, loadChat]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages.length]);

  // Load replies when opening a thread
  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || null,
    [threads, activeThreadId]
  );

  useEffect(() => {
    if (!activeThreadId) {
      setReplies([]);
      return;
    }
    let mounted = true;
    setIsLoadingReplies(true);
    communityRepository
      .fetchReplies(activeThreadId)
      .then((data) => {
        if (mounted) setReplies(data);
      })
      .catch((err) => {
        if (mounted) onShowToast?.(err?.message || 'Error al cargar respuestas.');
      })
      .finally(() => {
        if (mounted) setIsLoadingReplies(false);
      });
    return () => {
      mounted = false;
    };
  }, [activeThreadId, onShowToast]);

  const filteredThreads = useMemo(() => {
    const q = threadSearch.trim().toLowerCase();
    return threads.filter((t) => {
      if (selectedTopic !== 'ALL' && t.topic !== selectedTopic) return false;
      if (!q) return true;
      return `${t.title} ${t.body} ${t.author} ${t.topic}`
        .toLowerCase()
        .includes(q);
    });
  }, [threads, selectedTopic, threadSearch]);

  const handleCreateThread = async (e) => {
    e.preventDefault();
    if (!authUser || !newTitle.trim() || !newBody.trim() || isCreatingThread) {
      return;
    }
    setIsCreatingThread(true);
    try {
      const created = await communityRepository.createThread({
        title: newTitle,
        body: newBody,
        topic: newTopic,
        author: authUser.name,
        authorAvatar: authUser.avatarUrl,
        userId: authUser.id,
      });
      setThreads((prev) => [created, ...prev]);
      setNewTitle('');
      setNewBody('');
      setShowNewThread(false);
      onShowToast?.('¡Tema publicado en la comunidad!');
    } catch (err) {
      setThreadsError(err?.message || 'No se pudo publicar el tema.');
    } finally {
      setIsCreatingThread(false);
    }
  };

  const handleDeleteThread = async (threadId) => {
    if (!isAdmin) return;
    try {
      await communityRepository.deleteThread(threadId);
      setThreads((prev) => prev.filter((t) => t.id !== threadId));
      if (activeThreadId === threadId) setActiveThreadId(null);
      onShowToast?.('Tema eliminado por moderación.');
    } catch (err) {
      setThreadsError(err?.message || 'No se pudo eliminar el tema.');
    }
  };

  const handleAddReply = async (e) => {
    e.preventDefault();
    if (!authUser || !activeThreadId || !replyText.trim() || isSendingReply) {
      return;
    }
    setIsSendingReply(true);
    try {
      const created = await communityRepository.addReply(activeThreadId, {
        content: replyText,
        author: authUser.name,
        authorAvatar: authUser.avatarUrl,
        userId: authUser.id,
      });
      setReplies((prev) => [...prev, created]);
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThreadId
            ? { ...t, replyCount: (t.replyCount || 0) + 1 }
            : t
        )
      );
      setReplyText('');
    } catch (err) {
      onShowToast?.(err?.message || 'No se pudo enviar tu respuesta.');
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!authUser || !chatInput.trim() || isSendingChat) return;
    setIsSendingChat(true);
    setChatError('');
    try {
      const sent = await communityRepository.sendChatMessage({
        content: chatInput,
        author: authUser.name,
        authorAvatar: authUser.avatarUrl,
        userId: authUser.id,
      });
      setChatMessages((prev) =>
        prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]
      );
      setChatInput('');
    } catch (err) {
      setChatError(err?.message || 'No se pudo enviar tu mensaje.');
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleDeleteChatMessage = async (msgId) => {
    if (!isAdmin) return;
    try {
      await communityRepository.deleteChatMessage(msgId);
      setChatMessages((prev) => prev.filter((m) => m.id !== msgId));
    } catch (err) {
      setChatError(err?.message || 'No se pudo borrar el mensaje.');
    }
  };

  return (
    <section className="space-y-4">
      {/* Mobile Sub-Tab Switcher */}
      <div className="flex rounded-2xl border border-white/10 bg-[#120f24]/90 p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePanel('threads')}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition-all ${
            mobilePanel === 'threads'
              ? 'bg-gradient-to-r from-[#ff2a85]/85 to-[#ff7b00]/85 text-white'
              : 'text-slate-300'
          }`}
        >
          <MessagesSquare className="h-4 w-4" />
          Hilos del Foro ({threads.length})
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel('chat')}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition-all ${
            mobilePanel === 'chat'
              ? 'bg-[#00f0ff]/20 text-[#80f7ff] ring-1 ring-[#00f0ff]/45'
              : 'text-slate-300'
          }`}
        >
          <Radio className="h-4 w-4 text-emerald-400" />
          Chat en Vivo
        </button>
      </div>

      {/* Main 2-Column Community Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Foro de Hilos (Discusiones) */}
        <div
          className={`space-y-4 lg:col-span-7 xl:col-span-8 ${
            mobilePanel === 'chat' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Forum Header & Controls */}
          <div className="glass-panel rounded-3xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display flex items-center gap-2 text-xl font-extrabold text-white">
                  <MessagesSquare className="h-5 w-5 text-[#ff2a85]" />
                  Foro de Discusión de Leonida
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Teorías, preguntas, búsqueda de crew y plática libre entre jugadores
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowNewThread((prev) => !prev)}
                className="sunset-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-white sm:text-sm"
              >
                <Plus className="h-4 w-4" />
                <span>{showNewThread ? 'Cerrar editor' : 'Nuevo Tema'}</span>
              </button>
            </div>

            {/* Search + Topic Filter Pills */}
            <div className="mt-4 flex flex-col gap-3">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={threadSearch}
                  onChange={(e) => setThreadSearch(e.target.value)}
                  placeholder="Buscar temas, teorías, crews..."
                  className="w-full rounded-xl border border-white/10 bg-[#0b0a14]/85 py-2 pr-4 pl-10 text-sm text-white placeholder-slate-400 focus:border-[#00f0ff]/60 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedTopic('ALL')}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                    selectedTopic === 'ALL'
                      ? 'border-[#00f0ff]/70 bg-[#00f0ff]/18 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
                  }`}
                >
                  Todos
                </button>
                {FORUM_TOPICS.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() =>
                      setSelectedTopic(
                        selectedTopic === topic.id ? 'ALL' : topic.id
                      )
                    }
                    className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                      selectedTopic === topic.id
                        ? 'border-[#ff2a85]/80 bg-[#ff2a85]/22 text-white'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {topic.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Collapsible New Thread Composer (Google Auth Gated) */}
            {showNewThread && (
              <div className="mt-4 border-t border-white/10 pt-4">
                {!authUser ? (
                  <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#00f0ff]/30 bg-[#00f0ff]/[0.06] p-4 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-bold text-white">
                        Inicia sesión con Google para abrir un nuevo tema
                      </p>
                      <p className="mt-0.5 text-xs text-slate-300">
                        Cualquiera puede leer el foro, pero necesitas tu cuenta de Google para publicar.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onSignInWithGoogle}
                      className="sunset-btn shrink-0 cursor-pointer rounded-xl px-4 py-2 text-xs font-bold text-white"
                    >
                      Entrar con Google
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCreateThread} className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <input
                          type="text"
                          required
                          maxLength={120}
                          disabled={isCreatingThread}
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="Título de tu tema o pregunta..."
                          className="w-full rounded-xl border border-white/12 bg-[#0b0a14]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#ff2a85]/60 focus:outline-none"
                        />
                      </div>
                      <select
                        disabled={isCreatingThread}
                        value={newTopic}
                        onChange={(e) => setNewTopic(e.target.value)}
                        className="cursor-pointer rounded-xl border border-white/12 bg-[#0b0a14]/90 px-3 py-2.5 text-sm text-white focus:border-[#00f0ff]/60 focus:outline-none"
                      >
                        {FORUM_TOPICS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      required
                      rows={3}
                      disabled={isCreatingThread}
                      value={newBody}
                      onChange={(e) => setNewBody(e.target.value)}
                      placeholder="Escribe tu opinión, teoría, duda o invita jugadores a tu crew..."
                      className="w-full rounded-xl border border-white/12 bg-[#0b0a14]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#00f0ff]/60 focus:outline-none"
                    />
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <UserAvatar
                          name={authUser.name}
                          avatarUrl={authUser.avatarUrl}
                        />
                        <span>
                          Publicando como{' '}
                          <strong className="text-white">{authUser.name}</strong>
                        </span>
                      </div>
                      <button
                        type="submit"
                        disabled={isCreatingThread}
                        className="sunset-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
                      >
                        {isCreatingThread && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        <span>Publicar Tema</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Threads Error Alert */}
          {threadsError && (
            <div className="flex items-start justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/12 p-4 text-xs text-rose-200">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{threadsError}</span>
              </div>
              <button
                type="button"
                onClick={loadThreads}
                className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/20 px-2.5 py-1 font-semibold text-white hover:bg-rose-500/30"
              >
                <RefreshCw className="h-3 w-3" />
                Reintentar
              </button>
            </div>
          )}

          {/* Threads List */}
          {isLoadingThreads ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="glass-panel h-28 animate-pulse rounded-2xl border border-white/8"
                />
              ))}
            </div>
          ) : filteredThreads.length === 0 ? (
            <div className="glass-panel flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center">
              <MessageCircle className="mb-2 h-10 w-10 text-[#00f0ff]/70" />
              <h4 className="font-display text-lg font-bold text-white">
                Aún no hay temas en esta categoría
              </h4>
              <p className="mt-1 max-w-sm text-xs text-slate-400">
                ¡Rompe el hielo! Abre el primer tema para platicar sobre teorías, misiones o buscar equipo en Leonida.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredThreads.map((thread) => {
                const topicMeta = getTopicMeta(thread.topic);
                return (
                  <article
                    key={thread.id}
                    onClick={() => setActiveThreadId(thread.id)}
                    className="glass-card cursor-pointer rounded-2xl p-4 sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${topicMeta.badgeClass}`}
                      >
                        {topicMeta.label}
                      </span>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatRelativeDate(thread.createdAt)}
                        </span>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteThread(thread.id);
                            }}
                            title="Eliminar tema (Admin)"
                            className="cursor-pointer rounded-lg p-1 text-rose-400 hover:bg-rose-500/20 hover:text-rose-200"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <h4 className="font-display mt-2.5 text-lg font-bold text-white transition-colors hover:text-[#ff75b2]">
                      {thread.title}
                    </h4>
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-300/90">
                      {thread.body}
                    </p>

                    <div className="mt-3.5 flex items-center justify-between border-t border-white/8 pt-3 text-xs">
                      <div className="flex items-center gap-2">
                        <UserAvatar
                          name={thread.author}
                          avatarUrl={thread.authorAvatar}
                        />
                        <span className="font-semibold text-slate-200">
                          {thread.author}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-semibold text-slate-200">
                        <MessageSquare className="h-3.5 w-3.5 text-[#00f0ff]" />
                        {thread.replyCount}{' '}
                        {thread.replyCount === 1 ? 'respuesta' : 'respuestas'}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Vice City Lounge (Chat en Vivo) */}
        <aside
          className={`lg:col-span-5 xl:col-span-4 ${
            mobilePanel === 'threads' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="glass-panel sticky top-28 flex h-[600px] flex-col overflow-hidden rounded-3xl border border-[#00f0ff]/20 shadow-[0_0_32px_rgba(0,240,255,0.08)]">
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0d0b1b]/90 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-extrabold text-white">
                    Vice City Lounge
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Chat comunitario en tiempo real
                  </p>
                </div>
              </div>
              <span className="font-tech rounded-md border border-emerald-400/35 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold tracking-wider text-emerald-300 uppercase">
                EN VIVO
              </span>
            </div>

            {/* Chat Messages Feed */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {chatError && (
                <div className="rounded-xl border border-rose-500/35 bg-rose-500/12 p-3 text-xs text-rose-200">
                  {chatError}
                </div>
              )}

              {isLoadingChat ? (
                <div className="flex h-full items-center justify-center gap-2 text-xs text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-[#00f0ff]" />
                  <span>Conectando al lounge...</span>
                </div>
              ) : chatMessages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center text-xs text-slate-400">
                  <Radio className="mb-2 h-8 w-8 text-[#00f0ff]/60" />
                  <p className="font-semibold text-slate-200">
                    El chat está tranquilo ahora mismo
                  </p>
                  <p className="mt-1 max-w-[220px]">
                    ¡Saluda a la comunidad de Leonida o pregunta quién anda jugando!
                  </p>
                </div>
              ) : (
                chatMessages.map((msg) => {
                  const isOwn = authUser?.id && msg.userId === authUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`group flex items-start gap-2.5 ${
                        isOwn ? 'flex-row-reverse text-right' : ''
                      }`}
                    >
                      <UserAvatar
                        name={msg.author}
                        avatarUrl={msg.authorAvatar}
                      />
                      <div
                        className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs ${
                          isOwn
                            ? 'border border-[#ff2a85]/35 bg-[#ff2a85]/18 text-white'
                            : 'border border-white/10 bg-white/[0.05] text-slate-200'
                        }`}
                      >
                        <div
                          className={`flex items-center gap-1.5 text-[10px] ${
                            isOwn ? 'justify-end' : 'justify-between'
                          }`}
                        >
                          <span className="font-bold text-[#8cf8ff]">
                            {msg.author}
                          </span>
                          <span className="text-slate-400">
                            {formatRelativeDate(msg.createdAt)}
                          </span>
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteChatMessage(msg.id)}
                              title="Eliminar mensaje"
                              className="cursor-pointer text-rose-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-rose-200"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                        <p className="mt-1 break-words leading-relaxed">
                          {msg.content}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Chat Input (Google Auth Gated) */}
            <div className="border-t border-white/10 bg-[#0d0b1b]/95 p-3">
              {!authUser ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#00f0ff]/30 bg-[#00f0ff]/[0.07] px-3 py-2">
                  <span className="text-xs font-medium text-slate-200">
                    Inicia sesión con Google para chatear
                  </span>
                  <button
                    type="button"
                    onClick={onSignInWithGoogle}
                    className="sunset-btn shrink-0 cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                  >
                    Entrar
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSendChat} className="flex gap-2">
                  <input
                    type="text"
                    disabled={isSendingChat}
                    maxLength={300}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Escribe un mensaje en vivo..."
                    className="w-full rounded-xl border border-white/12 bg-[#141128] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#00f0ff]/60 focus:outline-none sm:text-sm"
                  />
                  <button
                    type="submit"
                    disabled={isSendingChat || !chatInput.trim()}
                    aria-label="Enviar mensaje"
                    className="sunset-btn flex shrink-0 cursor-pointer items-center justify-center rounded-xl px-3.5 py-2 text-white disabled:opacity-50"
                  >
                    {isSendingChat ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Thread Detail Modal */}
      {activeThread && (
        <div
          onClick={() => setActiveThreadId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06050c]/85 p-3 backdrop-blur-md sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="glass-panel relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/10 p-5">
              <div>
                <span
                  className={`inline-block rounded-lg border px-2.5 py-0.5 text-[11px] font-bold ${
                    getTopicMeta(activeThread.topic).badgeClass
                  }`}
                >
                  {activeThread.topic}
                </span>
                <h3 className="font-display mt-2 text-xl font-extrabold text-white">
                  {activeThread.title}
                </h3>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                  <UserAvatar
                    name={activeThread.author}
                    avatarUrl={activeThread.authorAvatar}
                  />
                  <span className="font-semibold text-slate-200">
                    {activeThread.author}
                  </span>
                  <span>· {formatRelativeDate(activeThread.createdAt)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveThreadId(null)}
                aria-label="Cerrar tema"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:border-[#ff2a85]/50 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Thread Body & Replies */}
            <div className="flex-1 overflow-y-auto p-5">
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">
                {activeThread.body}
              </p>

              <div className="mt-6 border-t border-white/10 pt-5">
                <h4 className="font-display text-sm font-bold text-white">
                  Respuestas ({replies.length})
                </h4>

                {/* Reply Composer */}
                {!authUser ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#00f0ff]/30 bg-[#00f0ff]/[0.07] p-3.5 text-xs">
                    <span className="font-semibold text-white">
                      Inicia sesión con Google para responder a este hilo
                    </span>
                    <button
                      type="button"
                      onClick={onSignInWithGoogle}
                      className="sunset-btn cursor-pointer rounded-xl px-3.5 py-1.5 font-bold text-white"
                    >
                      Entrar con Google
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleAddReply} className="mt-3 flex gap-2">
                    <input
                      type="text"
                      required
                      disabled={isSendingReply}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Escribe tu respuesta en este hilo..."
                      className="w-full rounded-xl border border-white/12 bg-[#0b0a14]/90 px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:border-[#ff2a85]/60 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSendingReply}
                      className="sunset-btn flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
                    >
                      {isSendingReply ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span>Responder</span>
                    </button>
                  </form>
                )}

                {/* Replies List */}
                <div className="mt-4 space-y-3">
                  {isLoadingReplies ? (
                    <div className="flex items-center justify-center gap-2 py-6 text-xs text-slate-400">
                      <Loader2 className="h-4 w-4 animate-spin text-[#00f0ff]" />
                      <span>Cargando respuestas...</span>
                    </div>
                  ) : replies.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-white/10 py-6 text-center text-xs text-slate-400">
                      Todavía no hay respuestas. ¡Sé el primero en opinar!
                    </p>
                  ) : (
                    replies.map((reply) => (
                      <div
                        key={reply.id}
                        className="rounded-2xl border border-white/8 bg-white/[0.03] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <UserAvatar
                              name={reply.author}
                              avatarUrl={reply.authorAvatar}
                            />
                            <span className="font-bold text-white">
                              {reply.author}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-400">
                            {formatRelativeDate(reply.createdAt)}
                          </span>
                        </div>
                        <p className="mt-2 pl-8 text-sm text-slate-300">
                          {reply.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
