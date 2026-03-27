import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

const FALLBACK_ROADMAP_KEY = 'roadmap_data';
const FALLBACK_PROGRESS_KEY = 'learning_progress';
const FALLBACK_COMMUNITY_KEY = 'community_messages_fallback';

function isSchemaCacheError(error: any) {
  const message = String(error?.message || '').toLowerCase();
  const details = String(error?.details || '').toLowerCase();
  return (
    error?.code === 'PGRST205' ||
    message.includes('could not find the table') ||
    message.includes('schema cache') ||
    details.includes('schema cache')
  );
}

function saveFallbackRoadmap(roadmap: any) {
  localStorage.setItem(FALLBACK_ROADMAP_KEY, JSON.stringify(roadmap));
  localStorage.setItem(
    FALLBACK_PROGRESS_KEY,
    JSON.stringify({
      current_topic_index: 0,
      completed_topics: 0,
      learning_minutes: 0,
      learning_streak: 0,
      certificates: 0,
    }),
  );
}

function getFallbackRoadmap() {
  try {
    const raw = localStorage.getItem(FALLBACK_ROADMAP_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getDefaultProgress() {
  return {
    current_topic_index: 0,
    completed_topics: 0,
    learning_minutes: 0,
    learning_streak: 0,
    certificates: 0,
  };
}

function getFallbackProgress() {
  try {
    const raw = localStorage.getItem(FALLBACK_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : getDefaultProgress();
  } catch {
    return getDefaultProgress();
  }
}

function setFallbackProgress(progress: any) {
  localStorage.setItem(FALLBACK_PROGRESS_KEY, JSON.stringify(progress));
}

function getFallbackCommunityMessages() {
  try {
    const raw = localStorage.getItem(FALLBACK_COMMUNITY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setFallbackCommunityMessages(messages: any[]) {
  localStorage.setItem(FALLBACK_COMMUNITY_KEY, JSON.stringify(messages));
}

async function getUserId() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data?.user?.id || null;
}

export function flattenTopics(roadmap: any) {
  if (!roadmap || !Array.isArray(roadmap.modules)) return [];

  const flattened: any[] = [];
  roadmap.modules.forEach((module: any, moduleIndex: number) => {
    const moduleTitle = module?.module_title || `Module ${moduleIndex + 1}`;
    const topics = Array.isArray(module?.topics) ? module.topics : [];

    topics.forEach((topic: any, topicIndex: number) => {
      flattened.push({
        ...topic,
        module_title: moduleTitle,
        module_index: moduleIndex,
        topic_index: topicIndex,
      });
    });
  });

  return flattened;
}

export async function saveRoadmap(roadmap: any) {
  if (!isSupabaseConfigured || !supabase) {
    saveFallbackRoadmap(roadmap);
    return;
  }

  const userId = await getUserId();
  if (!userId) throw new Error('User session not found. Please sign in again.');

  const { data: roadmapRow, error: roadmapError } = await supabase
    .from('roadmaps')
    .insert({
      user_id: userId,
      course_title: roadmap?.course_title || 'Learning Roadmap',
      estimated_difficulty: roadmap?.estimated_difficulty || 'Beginner',
      raw_json: roadmap,
    })
    .select('id')
    .single();

  if (roadmapError) {
    if (isSchemaCacheError(roadmapError)) {
      saveFallbackRoadmap(roadmap);
      return;
    }
    throw roadmapError;
  }

  const { error: progressError } = await supabase
    .from('learning_progress')
    .upsert({
      user_id: userId,
      roadmap_id: roadmapRow.id,
      current_topic_index: 0,
      completed_topics: 0,
      learning_minutes: 0,
      learning_streak: 0,
      certificates: 0,
    }, { onConflict: 'user_id' });

  if (progressError && !isSchemaCacheError(progressError)) {
    throw progressError;
  }
}

export async function getRoadmap() {
  if (!isSupabaseConfigured || !supabase) return getFallbackRoadmap();

  const userId = await getUserId();
  if (!userId) return null;

  const { data, error } = await supabase
    .from('roadmaps')
    .select('raw_json, id, course_title, estimated_difficulty, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    if (isSchemaCacheError(error)) {
      return getFallbackRoadmap();
    }
    return null;
  }

  if (!data) return getFallbackRoadmap();

  return {
    ...(data.raw_json || {}),
    _roadmap_id: data.id,
    course_title: data.course_title,
    estimated_difficulty: data.estimated_difficulty,
  };
}

export async function getProgress() {
  if (!isSupabaseConfigured || !supabase) {
    return getFallbackProgress();
  }

  const userId = await getUserId();
  if (!userId) {
    return getFallbackProgress();
  }

  const { data, error } = await supabase
    .from('learning_progress')
    .select('current_topic_index, completed_topics, learning_minutes, learning_streak, certificates')
    .eq('user_id', userId)
    .maybeSingle();

  if (error && isSchemaCacheError(error)) {
    return getFallbackProgress();
  }

  return {
    current_topic_index: data?.current_topic_index || 0,
    completed_topics: data?.completed_topics || 0,
    learning_minutes: data?.learning_minutes || 0,
    learning_streak: data?.learning_streak || 0,
    certificates: data?.certificates || 0,
  };
}

export async function getCurrentTopic() {
  const roadmap = await getRoadmap();
  const topics = flattenTopics(roadmap);
  const progress = await getProgress();
  const currentIndex = progress.current_topic_index || 0;

  return {
    topic: topics[currentIndex] || topics[0] || null,
    currentIndex,
    totalTopics: topics.length,
    progress,
    roadmap,
  };
}

export async function markCurrentTopicComplete() {
  if (!isSupabaseConfigured || !supabase) {
    const current = await getCurrentTopic();
    const nextIndex = current.currentIndex < current.totalTopics - 1 ? current.currentIndex + 1 : current.currentIndex;
    setFallbackProgress({
      ...current.progress,
      current_topic_index: nextIndex,
      completed_topics: Math.min(current.totalTopics, (current.progress.completed_topics || 0) + 1),
      learning_minutes: (current.progress.learning_minutes || 0) + 20,
    });
    return;
  }

  const userId = await getUserId();
  if (!userId) {
    throw new Error('User session not found. Please sign in again.');
  }

  const current = await getCurrentTopic();
  const currentIndex = current.currentIndex;
  const totalTopics = current.totalTopics;
  const completed = current.progress.completed_topics || 0;
  const learningMinutes = current.progress.learning_minutes || 0;

  const nextIndex = currentIndex < totalTopics - 1 ? currentIndex + 1 : currentIndex;

  const { error } = await supabase
    .from('learning_progress')
    .update({
      current_topic_index: nextIndex,
      completed_topics: Math.min(totalTopics, completed + 1),
      learning_minutes: learningMinutes + 20,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId);

  if (error) {
    if (isSchemaCacheError(error)) {
      setFallbackProgress({
        ...current.progress,
        current_topic_index: nextIndex,
        completed_topics: Math.min(totalTopics, completed + 1),
        learning_minutes: learningMinutes + 20,
      });
      return;
    }
    throw error;
  }
}

export async function setCurrentTopicIndex(topicIndex: number) {
  if (!isSupabaseConfigured || !supabase) {
    const current = await getCurrentTopic();
    setFallbackProgress({
      ...current.progress,
      current_topic_index: topicIndex,
    });
    return;
  }

  const userId = await getUserId();
  if (!userId) {
    throw new Error('User session not found. Please sign in again.');
  }

  const { error } = await supabase
    .from('learning_progress')
    .update({
      current_topic_index: topicIndex,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', userId);

  if (error) {
    if (isSchemaCacheError(error)) {
      const current = await getCurrentTopic();
      setFallbackProgress({
        ...current.progress,
        current_topic_index: topicIndex,
      });
      return;
    }
    throw error;
  }
}

export async function navigateToNextTopic() {
  const current = await getCurrentTopic();
  const nextIndex = Math.min(current.currentIndex + 1, current.totalTopics - 1);
  
  if (nextIndex === current.currentIndex) {
    throw new Error('Already at the last topic');
  }
  
  await setCurrentTopicIndex(nextIndex);
  return nextIndex;
}

export async function navigateToPreviousTopic() {
  const current = await getCurrentTopic();
  const prevIndex = Math.max(current.currentIndex - 1, 0);
  
  if (prevIndex === current.currentIndex) {
    throw new Error('Already at the first topic');
  }
  
  await setCurrentTopicIndex(prevIndex);
  return prevIndex;
}

export async function getCommunityMessages(limit = 50) {
  if (!isSupabaseConfigured || !supabase) return getFallbackCommunityMessages().slice(-limit);

  const { data, error } = await supabase
    .from('community_messages')
    .select('id, user_id, content, created_at')
    .order('created_at', { ascending: true })
    .limit(limit);

  if (error) {
    if (isSchemaCacheError(error)) {
      return getFallbackCommunityMessages().slice(-limit);
    }
    return [];
  }

  if (!data) return getFallbackCommunityMessages().slice(-limit);
  return data;
}

export async function sendCommunityMessage(content: string) {
  if (!isSupabaseConfigured || !supabase) {
    const items = getFallbackCommunityMessages();
    items.push({
      id: `local-${Date.now()}`,
      user_id: 'local-user',
      content,
      created_at: new Date().toISOString(),
    });
    setFallbackCommunityMessages(items);
    return;
  }

  const userId = await getUserId();
  if (!userId) {
    throw new Error('User session not found. Please sign in again.');
  }

  const { error } = await supabase
    .from('community_messages')
    .insert({
      user_id: userId,
      content,
    });

  if (error) {
    if (isSchemaCacheError(error)) {
      const items = getFallbackCommunityMessages();
      items.push({
        id: `local-${Date.now()}`,
        user_id: userId,
        content,
        created_at: new Date().toISOString(),
      });
      setFallbackCommunityMessages(items);
      return;
    }
    throw error;
  }
}
