import { supabase } from '../lib/supabase';

export const FORUM_TOPICS = [
  {
    id: 'Discusión General',
    label: 'Discusión General',
    badgeClass: 'bg-[#00f0ff]/15 text-[#75f6ff] border-[#00f0ff]/35',
  },
  {
    id: 'Teorías y Lore',
    label: 'Teorías y Lore',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-400/35',
  },
  {
    id: 'Preguntas y Ayuda',
    label: 'Preguntas y Ayuda',
    badgeClass: 'bg-[#ff7b00]/15 text-[#ffaa5c] border-[#ff7b00]/35',
  },
  {
    id: 'Busco Crew / Online',
    label: 'Busco Crew / Online',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
  },
  {
    id: 'Clips y Memes',
    label: 'Clips y Memes',
    badgeClass: 'bg-[#ff2a85]/15 text-[#ff6eb0] border-[#ff2a85]/35',
  },
];

export function getTopicMeta(topicId) {
  return (
    FORUM_TOPICS.find((t) => t.id === topicId) || FORUM_TOPICS[0]
  );
}

function formatCommunityError(error, fallback) {
  if (!error) return fallback;
  if (error.code === '42P01' || error.code === 'PGRST205') {
    return 'Las tablas de Comunidad (forum_threads, forum_replies, chat_messages) aún no existen en Supabase. Ejecuta el SQL de configuración en tu Supabase SQL Editor.';
  }
  if (error.code === '42501') {
    return `Permiso denegado en Supabase (${error.message}). Revisa las políticas RLS de las tablas de Comunidad.`;
  }
  return error.message || fallback;
}

function normalizeThread(row) {
  const replyCount =
    Array.isArray(row.forum_replies) && row.forum_replies[0]?.count !== undefined
      ? Number(row.forum_replies[0].count)
      : 0;

  return {
    id: row.id,
    title: row.title || 'Tema sin título',
    body: row.body || '',
    topic: row.topic || 'Discusión General',
    author: row.author || 'Jugador_Leonida',
    authorAvatar: row.author_avatar || '',
    userId: row.user_id || null,
    createdAt: row.created_at || new Date().toISOString(),
    replyCount,
  };
}

function normalizeReply(row) {
  return {
    id: row.id,
    threadId: row.thread_id,
    content: row.content || '',
    author: row.author || 'Jugador_Leonida',
    authorAvatar: row.author_avatar || '',
    userId: row.user_id || null,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

function normalizeChatMessage(row) {
  return {
    id: row.id,
    content: row.content || '',
    author: row.author || 'Jugador_Leonida',
    authorAvatar: row.author_avatar || '',
    userId: row.user_id || null,
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export const communityRepository = {
  // --- Forum Threads ---
  async fetchThreads() {
    let { data, error } = await supabase
      .from('forum_threads')
      .select('*, forum_replies(count)')
      .order('created_at', { ascending: false });

    if (error && (error.code === 'PGRST200' || error.message?.includes('relationship'))) {
      const fallback = await supabase
        .from('forum_threads')
        .select('*')
        .order('created_at', { ascending: false });
      data = fallback.data;
      error = fallback.error;
    }

    if (error) {
      throw new Error(
        formatCommunityError(error, 'No se pudieron cargar los temas del foro.')
      );
    }

    return (data || []).map(normalizeThread);
  },

  async createThread({ title, body, topic, author, authorAvatar, userId }) {
    const { data, error } = await supabase
      .from('forum_threads')
      .insert({
        title: title.trim(),
        body: body.trim(),
        topic: topic || 'Discusión General',
        author: author || 'Jugador_Leonida',
        author_avatar: authorAvatar || '',
        user_id: userId,
      })
      .select()
      .single();

    if (error) {
      throw new Error(
        formatCommunityError(error, 'No se pudo publicar el tema en el foro.')
      );
    }

    return normalizeThread(data);
  },

  async deleteThread(threadId) {
    const { error } = await supabase
      .from('forum_threads')
      .delete()
      .eq('id', threadId);

    if (error) {
      throw new Error(
        formatCommunityError(error, 'No se pudo eliminar el tema.')
      );
    }
    return true;
  },

  // --- Thread Replies ---
  async fetchReplies(threadId) {
    const { data, error } = await supabase
      .from('forum_replies')
      .select('*')
      .eq('thread_id', threadId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(
        formatCommunityError(error, 'No se pudieron cargar las respuestas.')
      );
    }

    return (data || []).map(normalizeReply);
  },

  async addReply(threadId, { content, author, authorAvatar, userId }) {
    const { data, error } = await supabase
      .from('forum_replies')
      .insert({
        thread_id: threadId,
        content: content.trim(),
        author: author || 'Jugador_Leonida',
        author_avatar: authorAvatar || '',
        user_id: userId,
      })
      .select()
      .single();

    if (error) {
      throw new Error(
        formatCommunityError(error, 'No se pudo enviar tu respuesta.')
      );
    }

    return normalizeReply(data);
  },

  // --- Live Chat (Vice City Lounge) ---
  async fetchChatMessages(limit = 60) {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(
        formatCommunityError(error, 'No se pudo cargar el chat en vivo.')
      );
    }

    return (data || []).reverse().map(normalizeChatMessage);
  },

  async sendChatMessage({ content, author, authorAvatar, userId }) {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        content: content.trim(),
        author: author || 'Jugador_Leonida',
        author_avatar: authorAvatar || '',
        user_id: userId,
      })
      .select()
      .single();

    if (error) {
      throw new Error(
        formatCommunityError(error, 'No se pudo enviar tu mensaje al chat.')
      );
    }

    return normalizeChatMessage(data);
  },

  async deleteChatMessage(messageId) {
    const { error } = await supabase
      .from('chat_messages')
      .delete()
      .eq('id', messageId);

    if (error) {
      throw new Error(
        formatCommunityError(error, 'No se pudo eliminar el mensaje.')
      );
    }
    return true;
  },

  subscribeToChat({ onInsert, onDelete }) {
    const channel = supabase
      .channel('leonida-lounge-chat')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        (payload) => {
          if (payload.new) {
            onInsert?.(normalizeChatMessage(payload.new));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'chat_messages' },
        (payload) => {
          if (payload.old?.id) {
            onDelete?.(payload.old.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },
};
