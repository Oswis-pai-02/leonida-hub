import { supabase, STORAGE_BUCKET } from '../lib/supabase';
import { SEED_POSTS } from '../data/seedPosts';

const USER_STATE_STORAGE_KEY = 'leonida_hub_user_state_v1';

const DEFAULT_USER_STATE = {
  upvotedIds: [],
  foundIds: [],
  reportedIds: [],
  spoilerFreeMode: true,
  authorName: '',
};

function safeParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function formatSupabaseError(error, fallbackMessage) {
  if (!error) return fallbackMessage;
  if (error.code === '42501') {
    return `Permiso denegado en Supabase (${error.message}). Verifica las políticas RLS o permisos GRANT para el rol "anon".`;
  }
  if (error.message?.toLowerCase().includes('fetch')) {
    return 'Error de conexión con Supabase. Verifica tu conexión a internet y las credenciales en .env.';
  }
  return error.message || fallbackMessage;
}

function normalizePost(row) {
  const commentCount =
    Array.isArray(row.comments) && row.comments[0]?.count !== undefined
      ? Number(row.comments[0].count)
      : typeof row.comment_count === 'number'
        ? row.comment_count
        : 0;

  return {
    id: row.id,
    title: row.title || 'Hallazgo sin título',
    category: row.category || 'Easter Eggs',
    region: row.region || 'Vice City',
    coordinates: row.coordinates || `${row.region || 'Leonida'} · Ubicación comunitaria`,
    difficulty: row.difficulty || 'Medio',
    author: row.author || 'Explorador_VC',
    createdAt: row.created_at || new Date().toISOString(),
    isSpoiler: Boolean(row.is_spoiler),
    upvotes: Number(row.upvotes ?? 0),
    reports: Number(row.reports ?? 0),
    imageUrl: row.image_url || '',
    description: row.description || '',
    instructions: row.instructions || row.description || '',
    commentCount,
  };
}

function normalizeComment(row) {
  return {
    id: row.id,
    postId: row.post_id,
    author: row.author || 'Jugador_Leonida',
    text: row.content ?? row.text ?? '',
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function buildPostInsertPayload(data, includeExtended = true) {
  const base = {
    title: data.title.trim(),
    category: data.category,
    region: data.region,
    difficulty: data.difficulty || 'Medio',
    author: data.author?.trim() || 'Explorador_VC',
    is_spoiler: Boolean(data.isSpoiler),
    upvotes: typeof data.upvotes === 'number' ? data.upvotes : 1,
    image_url: data.imageUrl || '',
    description: data.description.trim(),
  };

  if (includeExtended) {
    return {
      ...base,
      coordinates: data.coordinates?.trim() || `${data.region} · Ubicación comunitaria`,
      instructions: data.instructions?.trim() || data.description.trim(),
    };
  }
  return base;
}

export const postsRepository = {
  // --- Local user progress & preferences (no auth required) ---
  getUserState() {
    const stored = safeParse(localStorage.getItem(USER_STATE_STORAGE_KEY), null);
    return {
      ...DEFAULT_USER_STATE,
      ...(stored || {}),
    };
  },

  saveUserState(nextState) {
    try {
      localStorage.setItem(USER_STATE_STORAGE_KEY, JSON.stringify(nextState));
    } catch (error) {
      console.error('Error guardando estado local del jugador:', error);
    }
  },

  toggleFound(postId) {
    const userState = this.getUserState();
    const alreadyFound = userState.foundIds.includes(postId);
    const nextFoundIds = alreadyFound
      ? userState.foundIds.filter((id) => id !== postId)
      : [...userState.foundIds, postId];

    const nextUserState = { ...userState, foundIds: nextFoundIds };
    this.saveUserState(nextUserState);
    return nextUserState;
  },

  setSpoilerFreeMode(enabled) {
    const userState = this.getUserState();
    const nextUserState = { ...userState, spoilerFreeMode: Boolean(enabled) };
    this.saveUserState(nextUserState);
    return nextUserState;
  },

  setAuthorName(authorName) {
    const userState = this.getUserState();
    const nextUserState = { ...userState, authorName };
    this.saveUserState(nextUserState);
    return nextUserState;
  },

  // --- Supabase: Posts ---
  async fetchPosts() {
    // Try fetching with comment counts via foreign key first; fall back to plain select if no FK relation exists
    let { data, error } = await supabase
      .from('posts')
      .select('*, comments(count)')
      .order('created_at', { ascending: false });

    if (error && (error.code === 'PGRST200' || error.message?.includes('relationship'))) {
      const fallback = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false });
      data = fallback.data;
      error = fallback.error;
    }

    if (error) {
      throw new Error(
        formatSupabaseError(error, 'No se pudieron cargar las publicaciones desde Supabase.')
      );
    }

    return (data || []).map(normalizePost);
  },

  async uploadPostImage(file) {
    const ext = file.name?.split('.').pop()?.toLowerCase() || 'jpg';
    const safeExt = ext.replace(/[^a-z0-9]/g, '') || 'jpg';
    const uniqueName = `hallazgo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(uniqueName, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || 'image/jpeg',
      });

    if (uploadError) {
      throw new Error(
        formatSupabaseError(
          uploadError,
          `No se pudo subir la imagen al bucket "${STORAGE_BUCKET}".`
        )
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(uniqueName);

    if (!publicUrlData?.publicUrl) {
      throw new Error('No se pudo obtener la URL pública de la imagen subida.');
    }

    return publicUrlData.publicUrl;
  },

  async createPost(newPostData) {
    let imageUrl = newPostData.imageUrl || '';

    if (newPostData.imageFile) {
      imageUrl = await this.uploadPostImage(newPostData.imageFile);
    }

    const payload = buildPostInsertPayload({ ...newPostData, imageUrl }, true);

    let { data, error } = await supabase
      .from('posts')
      .insert(payload)
      .select()
      .single();

    // If optional columns like coordinates/instructions aren't in the user's schema, retry with core columns
    if (error && error.code === 'PGRST204') {
      const corePayload = buildPostInsertPayload({ ...newPostData, imageUrl }, false);
      const retry = await supabase
        .from('posts')
        .insert(corePayload)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(
        formatSupabaseError(error, 'No se pudo guardar la publicación en Supabase.')
      );
    }

    return normalizePost(data);
  },

  async seedInitialPosts() {
    const payloads = SEED_POSTS.map((post) => buildPostInsertPayload(post, true));

    let { data, error } = await supabase
      .from('posts')
      .insert(payloads)
      .select();

    if (error && error.code === 'PGRST204') {
      const corePayloads = SEED_POSTS.map((post) =>
        buildPostInsertPayload(post, false)
      );
      const retry = await supabase
        .from('posts')
        .insert(corePayloads)
        .select();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(
        formatSupabaseError(
          error,
          'No se pudieron insertar los ejemplos iniciales en Supabase.'
        )
      );
    }

    return (data || [])
      .map(normalizePost)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  },

  async toggleUpvote(postId, currentUpvotes) {
    const userState = this.getUserState();
    const alreadyUpvoted = userState.upvotedIds.includes(postId);
    const nextUpvotes = Math.max(0, Number(currentUpvotes || 0) + (alreadyUpvoted ? -1 : 1));

    const { data, error } = await supabase
      .from('posts')
      .update({ upvotes: nextUpvotes })
      .eq('id', postId)
      .select('id, upvotes')
      .single();

    if (error) {
      throw new Error(
        formatSupabaseError(error, 'No se pudo actualizar el voto en Supabase.')
      );
    }

    const nextUpvotedIds = alreadyUpvoted
      ? userState.upvotedIds.filter((id) => id !== postId)
      : [...userState.upvotedIds, postId];

    const nextUserState = { ...userState, upvotedIds: nextUpvotedIds };
    this.saveUserState(nextUserState);

    return {
      upvotes: Number(data?.upvotes ?? nextUpvotes),
      userState: nextUserState,
    };
  },

  async reportPost(postId, currentReports) {
    const userState = this.getUserState();
    const reportedIds = userState.reportedIds || [];
    if (reportedIds.includes(postId)) {
      return { reports: Number(currentReports || 0), userState };
    }

    const nextReports = Number(currentReports || 0) + 1;
    const { data, error } = await supabase
      .from('posts')
      .update({ reports: nextReports })
      .eq('id', postId)
      .select('id, reports')
      .single();

    if (error) {
      if (error.code === 'PGRST204' || error.code === '42703') {
        throw new Error(
          'Falta la columna "reports" en la tabla posts de Supabase. Ejecuta: ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS reports int DEFAULT 0;'
        );
      }
      throw new Error(
        formatSupabaseError(error, 'No se pudo enviar el reporte a Supabase.')
      );
    }

    const nextUserState = {
      ...userState,
      reportedIds: [...reportedIds, postId],
    };
    this.saveUserState(nextUserState);

    return {
      reports: Number(data?.reports ?? nextReports),
      userState: nextUserState,
    };
  },

  // --- Supabase: Comments ---
  async fetchComments(postId) {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(
        formatSupabaseError(error, 'No se pudieron cargar los comentarios.')
      );
    }

    return (data || []).map(normalizeComment);
  },

  async addComment(postId, { author, text }) {
    const cleanAuthor = author?.trim() || 'Jugador_Leonida';
    const cleanText = text.trim();

    let { data, error } = await supabase
      .from('comments')
      .insert({
        post_id: postId,
        author: cleanAuthor,
        content: cleanText,
      })
      .select()
      .single();

    // Fallback if the table uses `text` instead of `content`
    if (error && error.code === 'PGRST204' && error.message?.includes('content')) {
      const retry = await supabase
        .from('comments')
        .insert({
          post_id: postId,
          author: cleanAuthor,
          text: cleanText,
        })
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(
        formatSupabaseError(error, 'No se pudo publicar tu comentario en Supabase.')
      );
    }

    return normalizeComment(data);
  },
};
