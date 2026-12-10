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
import InteractiveMapView from './components/InteractiveMapView';
import CommunityHub from './components/CommunityHub';
import PostDetailModal from './components/PostDetailModal';
import CreatePostModal from './components/CreatePostModal';
import { postsRepository } from './services/postsRepository';
import { ADMIN_EMAIL, supabase } from './lib/supabase';

function mapSupabaseUser(user) {
  if (!user) return null;
  const meta = user.user_metadata || {};
  return {
    id: user.id,
    email: user.email || '',
    name:
      meta.full_name ||
      meta.name ||
      (user.email ? user.email.split('@')[0] : 'Jugador_Leonida'),
    avatarUrl: meta.avatar_url || meta.picture || '',
  };
}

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
  const [deletingIds, setDeletingIds] = useState([]);
  const [errorBanner, setErrorBanner] = useState('');

  // Auth state (Supabase Google OAuth) & unique user votes
  const [authUser, setAuthUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [userVotedIds, setUserVotedIds] = useState([]);

  // View mode: 'feed' (Vista Foro) | 'map' (Mapa Interactivo)
  const [viewMode, setViewMode] = useState('feed');

  // Personal progress & preferences stay in localStorage
  const [userState, setUserState] = useState(() =>
    postsRepository.getUserState()
  );

  // Filters & search (default sort: popularity / most confirmed)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedRegion, setSelectedRegion] = useState('ALL');
  const [sortBy, setSortBy] = useState('upvotes');
  const [onlyUnfound, setOnlyUnfound] = useState(false);
  const [onlyReported, setOnlyReported] = useState(false);

  // Per-session individually revealed spoiler post IDs
  const [revealedSpoilerIds, setRevealedSpoilerIds] = useState([]);

  // Modals & toast
  const [activePostId, setActivePostId] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const isAdmin = Boolean(
    authUser?.email &&
      authUser.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  const showToast = (message) => {
    setToastMessage(message);
    window.clearTimeout(window.__leonidaToastTimer);
    window.__leonidaToastTimer = window.setTimeout(() => {
      setToastMessage('');
    }, 3400);
  };

  // Subscribe to Supabase Auth session
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setAuthUser(mapSupabaseUser(data?.session?.user));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        const mapped = mapSupabaseUser(session?.user);
        setAuthUser(mapped);
        if (!mapped) {
          setOnlyReported(false);
        }
      }
    });

    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  // Load unique votes for the authenticated user from Supabase `post_votes`
  useEffect(() => {
    let active = true;
    if (!authUser?.id) {
      setUserVotedIds([]);
      return;
    }
    postsRepository.fetchUserVotes(authUser.id).then((ids) => {
      if (active) setUserVotedIds(ids);
    });
    return () => {
      active = false;
    };
  }, [authUser?.id]);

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

  // Auth handlers
  const handleSignInWithGoogle = async () => {
    setIsAuthLoading(true);
    setErrorBanner('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
    } catch (err) {
      setErrorBanner(
        err?.message ||
          'No se pudo iniciar sesión con Google. Verifica el proveedor Google en Supabase Auth.'
      );
      setIsAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setOnlyReported(false);
    showToast('Sesión cerrada. Puedes seguir explorando como invitado.');
  };

  // Post & filter handlers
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
    if (!authUser?.id) {
      showToast('Inicia sesión con Google para confirmar hallazgos.');
      return;
    }
    if (upvotingIds.includes(postId)) return;
    const target = posts.find((p) => p.id === postId);
    if (!target) return;

    const alreadyUpvoted = userVotedIds.includes(postId);
    setUpvotingIds((prev) => [...prev, postId]);
    setErrorBanner('');

    try {
      const { upvotes, voted } = await postsRepository.toggleUpvote(
        postId,
        target.upvotes,
        authUser.id,
        alreadyUpvoted
      );
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, upvotes } : p))
      );
      setUserVotedIds((prev) =>
        voted
          ? prev.includes(postId)
            ? prev
            : [...prev, postId]
          : prev.filter((id) => id !== postId)
      );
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
      showToast(
        `Publicación reportada (${reason}). ¡Gracias por ayudar a moderar Leonida Hub!`
      );
    } finally {
      setReportingIds((prev) => prev.filter((id) => id !== postId));
    }
  };

  const handleDeletePost = async (postId) => {
    if (!isAdmin || deletingIds.includes(postId)) return;

    setDeletingIds((prev) => [...prev, postId]);
    setErrorBanner('');
    try {
      await postsRepository.deletePost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      if (activePostId === postId) {
        setActivePostId(null);
      }
      showToast('Publicación eliminada permanentemente de Supabase.');
    } catch (err) {
      setErrorBanner(
        err?.message ||
          'No se pudo eliminar la publicación. Verifica las políticas DELETE de RLS en Supabase.'
      );
    } finally {
      setDeletingIds((prev) => prev.filter((id) => id !== postId));
    }
  };

  const handleCreatePost = async (newPostData) => {
    if (!authUser && newPostData.author) {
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
    if (!authUser) {
      const updatedUser = postsRepository.setAuthorName(authorName);
      setUserState(updatedUser);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedRegion('ALL');
    setOnlyUnfound(false);
    setOnlyReported(false);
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

  const reportedCount = useMemo(
    () => posts.filter((p) => (p.reports || 0) > 0).length,
    [posts]
  );

  // Filtered & sorted posts
  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = posts.filter((post) => {
      if (isAdmin && onlyReported && (post.reports || 0) <= 0) {
        return false;
      }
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
      if (isAdmin && onlyReported) {
        const diffReports = (b.reports || 0) - (a.reports || 0);
        if (diffReports !== 0) return diffReports;
      }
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
    isAdmin,
    onlyReported,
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
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onToggleSpoilerFree={handleToggleSpoilerFree}
        onOpenCreateModal={() => setIsCreateOpen(true)}
        authUser={authUser}
        isAdmin={isAdmin}
        isAuthLoading={isAuthLoading}
        onSignInWithGoogle={handleSignInWithGoogle}
        onSignOut={handleSignOut}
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
                Red Colaborativa en Vivo · Mapa Interactivo y Base de Datos
              </div>
              <h2 className="font-display mt-3 text-2xl font-black tracking-tight text-white sm:text-4xl">
                Descubre y verifica los secretos de{' '}
                <span className="sunset-gradient-text">Vice City y Leonida</span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300 sm:text-base">
                Explora robos, autos raros, cajeros remolcables y Easter Eggs en
                el foro o directamente sobre el mapa interactivo de Leonida.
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

        {/* Search & Filters (only for Hallazgos & Mapa views) */}
        {viewMode !== 'community' && (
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
            isAdmin={isAdmin}
            onlyReported={onlyReported}
            reportedCount={reportedCount}
            onToggleOnlyReported={() => setOnlyReported((prev) => !prev)}
            resultCount={filteredPosts.length}
            totalCount={posts.length}
            onResetFilters={handleResetFilters}
          />
        )}

        {/* Main Content: Community Hub OR Interactive Map OR Findings Feed */}
        <section className={viewMode === 'community' ? 'mt-2' : 'mt-6'}>
          {viewMode === 'community' ? (
            <CommunityHub
              authUser={authUser}
              isAdmin={isAdmin}
              onSignInWithGoogle={handleSignInWithGoogle}
              onShowToast={showToast}
            />
          ) : isLoadingPosts ? (
            <PostGridSkeleton />
          ) : viewMode === 'map' ? (
            <InteractiveMapView
              posts={filteredPosts}
              foundIds={userState.foundIds}
              spoilerFreeMode={userState.spoilerFreeMode}
              revealedSpoilerIds={revealedSpoilerIds}
              onSelectPost={(id) => setActivePostId(id)}
            />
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
                {onlyReported
                  ? 'No hay publicaciones reportadas pendientes'
                  : 'No se encontraron hallazgos con esos filtros'}
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-slate-400">
                {onlyReported
                  ? 'La comunidad de Leonida está limpia por ahora.'
                  : 'Prueba ajustando tu búsqueda o comparte tú mismo el primer descubrimiento en esta zona de Leonida.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#00f0ff]/50 hover:bg-[#00f0ff]/10"
                >
                  Restablecer filtros
                </button>
                {!onlyReported && (
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(true)}
                    className="sunset-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white"
                  >
                    <Plus className="h-4 w-4" />
                    Publicar Hallazgo
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filteredPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  isUpvoted={userVotedIds.includes(post.id)}
                  isUpvoting={upvotingIds.includes(post.id)}
                  isFound={userState.foundIds.includes(post.id)}
                  isAdmin={isAdmin}
                  isDeleting={deletingIds.includes(post.id)}
                  isSpoilerBlurred={isPostSpoilerBlurred(post)}
                  onRevealSpoiler={handleRevealSpoiler}
                  onToggleUpvote={handleToggleUpvote}
                  onToggleFound={handleToggleFound}
                  onDeletePost={handleDeletePost}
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
          authUser={authUser}
          isAdmin={isAdmin}
          isUpvoted={userVotedIds.includes(activePost.id)}
          isUpvoting={upvotingIds.includes(activePost.id)}
          isFound={userState.foundIds.includes(activePost.id)}
          isReported={(userState.reportedIds || []).includes(activePost.id)}
          isReporting={reportingIds.includes(activePost.id)}
          isDeleting={deletingIds.includes(activePost.id)}
          isSpoilerBlurred={isPostSpoilerBlurred(activePost)}
          defaultAuthorName={userState.authorName}
          onSignInWithGoogle={handleSignInWithGoogle}
          onRevealSpoiler={handleRevealSpoiler}
          onToggleUpvote={handleToggleUpvote}
          onToggleFound={handleToggleFound}
          onReportPost={handleReportPost}
          onDeletePost={handleDeletePost}
          onCommentAdded={handleCommentAdded}
          onAuthorSaved={handleAuthorSaved}
          onClose={() => setActivePostId(null)}
        />
      )}

      {/* Create Post Modal */}
      {isCreateOpen && (
        <CreatePostModal
          defaultAuthorName={userState.authorName}
          authUser={authUser}
          onSignInWithGoogle={handleSignInWithGoogle}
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
