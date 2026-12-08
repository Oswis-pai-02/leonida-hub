import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Compass,
  Database,
  Loader2,
  Map,
  Plus,
  RefreshCw,
  SearchX,
  Sparkles,
  X,
} from 'lucide-react';
import Navbar from './components/Navbar';
import FilterBar from './components/FilterBar';
import PostCard from './components/PostCard';
import PostDetailModal from './components/PostDetailModal';
import CreatePostModal from './components/CreatePostModal';
import { postsRepository } from './services/postsRepository';

function PostGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="glass-panel overflow-hidden rounded-2xl border border-white/8"
        >
          <div className="aspect-[16/10] w-full animate-pulse bg-white/6" />
          <div className="space-y-3 p-4">
            <div className="h-5 w-4/5 animate-pulse rounded-lg bg-white/10" />
            <div className="h-4 w-full animate-pulse rounded-lg bg-white/6" />
            <div className="h-4 w-2/3 animate-pulse rounded-lg bg-white/6" />
            <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3">
              <div className="h-7 w-28 animate-pulse rounded-xl bg-white/8" />
              <div className="h-7 w-28 animate-pulse rounded-xl bg-white/8" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [posts, setPosts] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [upvotingIds, setUpvotingIds] = useState([]);
  const [reportingIds, setReportingIds] = useState([]);
  const [errorBanner, setErrorBanner] = useState('');

  // Personal progress & preferences stay in localStorage
  const [userState, setUserState] = useState(() =>
    postsRepository.getUserState()
  );

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedRegion, setSelectedRegion] = useState('ALL');
  const [sortBy, setSortBy] = useState('recent');
  const [onlyUnfound, setOnlyUnfound] = useState(false);

  // Per-session individually revealed spoiler post IDs
  const [revealedSpoilerIds, setRevealedSpoilerIds] = useState([]);

  // Modals & toast
  const [activePostId, setActivePostId] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (message) => {
    setToastMessage(message);
    window.clearTimeout(window.__leonidaToastTimer);
    window.__leonidaToastTimer = window.setTimeout(() => {
      setToastMessage('');
    }, 3400);
  };

  const loadPosts = useCallback(async () => {
    setIsLoadingPosts(true);
    setErrorBanner('');
    try {
      const data = await postsRepository.fetchPosts();
      setPosts(data);
    } catch (err) {
      setErrorBanner(
        err?.message || 'Error al conectar con la base de datos de Supabase.'
      );
    } finally {
      setIsLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  // Handlers
  const handleToggleSpoilerFree = () => {
    const nextEnabled = !userState.spoilerFreeMode;
    const nextState = postsRepository.setSpoilerFreeMode(nextEnabled);
    setUserState(nextState);
    if (nextEnabled) {
      setRevealedSpoilerIds([]);
      showToast('Modo Sin Spoilers activado: contenido sensible difuminado.');
    } else {
      showToast('Modo Sin Spoilers desactivado: mostrando todos los hallazgos.');
    }
  };

  const handleRevealSpoiler = (postId) => {
    setRevealedSpoilerIds((prev) =>
      prev.includes(postId) ? prev : [...prev, postId]
    );
  };

  const handleToggleUpvote = async (postId) => {
    if (upvotingIds.includes(postId)) return;
    const target = posts.find((p) => p.id === postId);
    if (!target) return;

    setUpvotingIds((prev) => [...prev, postId]);
    setErrorBanner('');

    try {
      const { upvotes, userState: nextUserState } =
        await postsRepository.toggleUpvote(postId, target.upvotes);
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, upvotes } : p))
      );
      setUserState(nextUserState);
    } catch (err) {
      setErrorBanner(
        err?.message || 'No se pudo actualizar el voto en Supabase.'
      );
    } finally {
      setUpvotingIds((prev) => prev.filter((id) => id !== postId));
    }
  };

  const handleToggleFound = (postId) => {
    const wasFound = userState.foundIds.includes(postId);
    const nextUserState = postsRepository.toggleFound(postId);
    setUserState(nextUserState);
    showToast(
      wasFound
        ? 'Hallazgo desmarcado de tu progreso.'
        : '¡Hallazgo registrado en tu progreso de Leonida!'
    );
  };

  const handleReportPost = async (postId, reason) => {
    if (reportingIds.includes(postId)) return;
    const target = posts.find((p) => p.id === postId);
    if (!target) return;

    setReportingIds((prev) => [...prev, postId]);
    try {
      const { reports, userState: nextUserState } =
        await postsRepository.reportPost(postId, target.reports);
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, reports } : p))
      );
      setUserState(nextUserState);
      showToast(`Publicación reportada (${reason}). ¡Gracias por ayudar a moderar Leonida Hub!`);
    } finally {
      setReportingIds((prev) => prev.filter((id) => id !== postId));
    }
  };

  const handleCreatePost = async (newPostData) => {
    if (newPostData.author) {
      const updatedUser = postsRepository.setAuthorName(newPostData.author);
      setUserState(updatedUser);
    }
    const createdPost = await postsRepository.createPost(newPostData);
    setPosts((prev) => [createdPost, ...prev]);
    showToast('¡Hallazgo publicado en Supabase!');
    return createdPost;
  };

  const handleSeedInitialPosts = async () => {
    if (isSeeding) return;
    setIsSeeding(true);
    setErrorBanner('');
    try {
      const inserted = await postsRepository.seedInitialPosts();
      setPosts(inserted);
      showToast(
        `¡${inserted.length} hallazgos iniciales cargados en Supabase!`
      );
    } catch (err) {
      setErrorBanner(
        err?.message || 'No se pudieron cargar los ejemplos iniciales.'
      );
    } finally {
      setIsSeeding(false);
    }
  };

  const handleCommentAdded = (postId) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, commentCount: (p.commentCount || 0) + 1 } : p
      )
    );
    showToast('Comentario guardado en Supabase.');
  };

  const handleAuthorSaved = (authorName) => {
    const updatedUser = postsRepository.setAuthorName(authorName);
    setUserState(updatedUser);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedRegion('ALL');
    setOnlyUnfound(false);
  };

  // Computed stats
  const validFoundCount = useMemo(() => {
    const existingIds = new Set(posts.map((p) => p.id));
    return userState.foundIds.filter((id) => existingIds.has(id)).length;
  }, [posts, userState.foundIds]);

  const totalConfirmations = useMemo(
    () => posts.reduce((acc, p) => acc + (p.upvotes || 0), 0),
    [posts]
  );

  // Filtered & sorted posts
  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = posts.filter((post) => {
      if (selectedCategory !== 'ALL' && post.category !== selectedCategory) {
        return false;
      }
      if (selectedRegion !== 'ALL' && post.region !== selectedRegion) {
        return false;
      }
      if (onlyUnfound && userState.foundIds.includes(post.id)) {
        return false;
      }
      if (!query) return true;

      const haystack = [
        post.title,
        post.description,
        post.instructions,
        post.category,
        post.region,
        post.coordinates,
        post.author,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'upvotes') return (b.upvotes || 0) - (a.upvotes || 0);
      if (sortBy === 'comments') {
        return (b.commentCount || 0) - (a.commentCount || 0);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [
    posts,
    searchQuery,
    selectedCategory,
    selectedRegion,
    onlyUnfound,
    sortBy,
    userState.foundIds,
  ]);

  const activePost = useMemo(
    () => posts.find((p) => p.id === activePostId) || null,
    [posts, activePostId]
  );

  const isPostSpoilerBlurred = (post) =>
    Boolean(
      post &&
        userState.spoilerFreeMode &&
        post.isSpoiler &&
        !revealedSpoilerIds.includes(post.id)
    );

  return (
    <div className="min-h-screen pb-16">
      <Navbar
        foundCount={validFoundCount}
        totalCount={posts.length}
        spoilerFreeMode={userState.spoilerFreeMode}
        onToggleSpoilerFree={handleToggleSpoilerFree}
        onOpenCreateModal={() => setIsCreateOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Global Supabase Error Alert */}
        {errorBanner && (
          <div
            role="alert"
            className="mb-5 flex flex-col gap-3 rounded-2xl border border-rose-500/45 bg-rose-500/12 px-4 py-3.5 text-sm text-rose-100 shadow-[0_0_24px_rgba(244,63,94,0.18)] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              <div>
                <p className="font-bold text-white">
                  Error de conexión o permisos con Supabase
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-rose-200/95">
                  {errorBanner}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={loadPosts}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-400/45 bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-rose-500/35"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reintentar
              </button>
              <button
                type="button"
                onClick={() => setErrorBanner('')}
                aria-label="Cerrar alerta"
                className="cursor-pointer rounded-lg p-1.5 text-rose-200 hover:bg-rose-500/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Compact Vice City Hero Strip */}
        <section className="glass-panel relative mb-6 overflow-hidden rounded-3xl p-5 sm:p-7">
          <div className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#ff2a85]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#00f0ff]/15 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#ff7b00]/35 bg-[#ff7b00]/12 px-3 py-1 text-xs font-semibold text-[#ffb066]">
                <Sparkles className="h-3.5 w-3.5" />
                Red Colaborativa en Vivo · Conectada a Supabase
              </div>
              <h2 className="font-display mt-3 text-2xl font-black tracking-tight text-white sm:text-4xl">
                Descubre y verifica los secretos de{' '}
                <span className="sunset-gradient-text">Vice City y Leonida</span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                Explora robos, autos raros, cajeros remolcables y Easter Eggs
                reportados por la comunidad. Valida hallazgos reales y marca tu
                camino al 100%.
              </p>
            </div>

            {/* Quick Community Metrics */}
            <div className="grid shrink-0 grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-2xl border border-white/10 bg-[#0b0a14]/75 px-3.5 py-3 text-center">
                <Compass className="mx-auto mb-1 h-4 w-4 text-[#00f0ff]" />
                <p className="font-tech text-xl font-bold text-white sm:text-2xl">
                  {isLoadingPosts ? '—' : posts.length}
                </p>
                <p className="text-[11px] text-slate-400">Hallazgos</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0b0a14]/75 px-3.5 py-3 text-center">
                <BadgeCheck className="mx-auto mb-1 h-4 w-4 text-[#ff2a85]" />
                <p className="font-tech text-xl font-bold text-white sm:text-2xl">
                  {isLoadingPosts ? '—' : totalConfirmations}
                </p>
                <p className="text-[11px] text-slate-400">Confirmados</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0b0a14]/75 px-3.5 py-3 text-center">
                <Map className="mx-auto mb-1 h-4 w-4 text-[#ff7b00]" />
                <p className="font-tech text-xl font-bold text-white sm:text-2xl">
                  6
                </p>
                <p className="text-[11px] text-slate-400">Regiones</p>
              </div>
            </div>
          </div>
        </section>

        {/* Search & Filters */}
        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedRegion={selectedRegion}
          onRegionChange={setSelectedRegion}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onlyUnfound={onlyUnfound}
          onToggleOnlyUnfound={() => setOnlyUnfound((prev) => !prev)}
          resultCount={filteredPosts.length}
          totalCount={posts.length}
          onResetFilters={handleResetFilters}
        />

        {/* Community Feed Grid */}
        <section className="mt-6">
          {isLoadingPosts ? (
            <PostGridSkeleton />
          ) : posts.length === 0 ? (
            <div className="glass-panel flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00f0ff]/35 bg-[#00f0ff]/10 text-[#00f0ff]">
                <Database className="h-7 w-7" />
              </div>
              <h3 className="font-display text-xl font-bold text-white">
                {errorBanner
                  ? 'No se pudieron cargar las publicaciones'
                  : 'Aún no hay hallazgos en la base de datos'}
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-400">
                {errorBanner
                  ? 'Revisa la alerta superior para corregir los permisos o la conexión con Supabase y vuelve a intentarlo.'
                  : 'Sé el primero en publicar una ubicación o carga los ejemplos iniciales para poblar Leonida Hub.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="sunset-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Publicar Hallazgo
                </button>
                <button
                  type="button"
                  disabled={isSeeding}
                  onClick={handleSeedInitialPosts}
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:border-[#00f0ff]/45 hover:bg-[#00f0ff]/10 hover:text-white disabled:cursor-wait disabled:opacity-60"
                >
                  {isSeeding ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#00f0ff]" />
                  ) : (
                    <Database className="h-4 w-4 text-[#00f0ff]" />
                  )}
                  <span>
                    {isSeeding
                      ? 'Cargando ejemplos...'
                      : 'Cargar ejemplos iniciales'}
                  </span>
                </button>
              </div>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="glass-panel flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ff2a85]/35 bg-[#ff2a85]/12 text-[#ff5ca3]">
                <SearchX className="h-7 w-7" />
              </div>
              <h3 className="font-display text-xl font-bold text-white">
                No se encontraron hallazgos con esos filtros
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-400">
                Prueba ajustando tu búsqueda o comparte tú mismo el primer
                descubrimiento en esta zona de Leonida.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#00f0ff]/50 hover:bg-[#00f0ff]/10"
                >
                  Restablecer filtros
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(true)}
                  className="sunset-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white"
                >
                  <Plus className="h-4 w-4" />
                  Publicar Hallazgo
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  isUpvoted={userState.upvotedIds.includes(post.id)}
                  isUpvoting={upvotingIds.includes(post.id)}
                  isFound={userState.foundIds.includes(post.id)}
                  isSpoilerBlurred={isPostSpoilerBlurred(post)}
                  onRevealSpoiler={handleRevealSpoiler}
                  onToggleUpvote={handleToggleUpvote}
                  onToggleFound={handleToggleFound}
                  onOpenDetail={(id) => setActivePostId(id)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="mx-auto mt-14 max-w-7xl border-t border-white/8 px-4 pt-6 text-center text-xs text-slate-500 sm:px-6 lg:px-8">
        <p>
          <span className="font-display font-bold text-slate-300">
            Leonida Hub
          </span>{' '}
          · Base de datos comunitaria en vivo con Supabase · Tu progreso
          personal (&quot;Ya lo encontré&quot;) se guarda en tu navegador.
        </p>
      </footer>

      {/* Detail Modal */}
      {activePost && (
        <PostDetailModal
          post={activePost}
          isUpvoted={userState.upvotedIds.includes(activePost.id)}
          isUpvoting={upvotingIds.includes(activePost.id)}
          isFound={userState.foundIds.includes(activePost.id)}
          isReported={(userState.reportedIds || []).includes(activePost.id)}
          isReporting={reportingIds.includes(activePost.id)}
          isSpoilerBlurred={isPostSpoilerBlurred(activePost)}
          defaultAuthorName={userState.authorName}
          onRevealSpoiler={handleRevealSpoiler}
          onToggleUpvote={handleToggleUpvote}
          onToggleFound={handleToggleFound}
          onReportPost={handleReportPost}
          onCommentAdded={handleCommentAdded}
          onAuthorSaved={handleAuthorSaved}
          onClose={() => setActivePostId(null)}
        />
      )}

      {/* Create Post Modal */}
      {isCreateOpen && (
        <CreatePostModal
          defaultAuthorName={userState.authorName}
          onCreatePost={handleCreatePost}
          onClose={() => setIsCreateOpen(false)}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed right-4 bottom-5 z-50 max-w-sm rounded-2xl border border-[#00f0ff]/45 bg-[#120f26]/95 px-4 py-3 text-xs font-semibold text-white shadow-[0_12px_36px_rgba(0,0,0,0.7),0_0_20px_rgba(0,240,255,0.25)] backdrop-blur-xl sm:right-6 sm:text-sm">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
