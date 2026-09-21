import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

async function getUserId() {
  if (!isSupabaseConfigured || !supabase) return null;

  // Sync any manually stored token into Supabase's native auth state if it's missing
  const localToken = localStorage.getItem('token');
  const { data: sessionData } = await supabase.auth.getSession();
  
  if (!sessionData?.session && localToken) {
    // Attempt to hydrate the supabase client state with the token
    const { data: authData } = await supabase.auth.getUser(localToken);
    if (authData?.user) {
      // Force set the session for subsequent database calls
      await supabase.auth.setSession({
        access_token: localToken,
        refresh_token: localStorage.getItem('refresh_token') || localToken,
      });
      return authData.user.id;
    }
  }
  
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
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');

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

  if (roadmapError) throw roadmapError;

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

  if (progressError) throw progressError;
}

export async function getRoadmap() {
  if (!isSupabaseConfigured || !supabase) return null;

  const userId = await getUserId();
  if (!userId) return null;

  const { data, error } = await supabase
    .from('roadmaps')
    .select('raw_json, id, course_title, estimated_difficulty, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;

  return {
    ...(data.raw_json || {}),
    _roadmap_id: data.id,
    course_title: data.course_title,
    estimated_difficulty: data.estimated_difficulty,
  };
}

export async function getProgress() {
  const defaultProgress = {
    current_topic_index: 0,
    completed_topics: 0,
    learning_minutes: 0,
    learning_streak: 0,
    certificates: 0,
  };

  if (!isSupabaseConfigured || !supabase) return defaultProgress;

  const userId = await getUserId();
  if (!userId) return defaultProgress;

  const { data, error } = await supabase
    .from('learning_progress')
    .select('current_topic_index, completed_topics, learning_minutes, learning_streak, certificates')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data) return defaultProgress;

  return {
    current_topic_index: data.current_topic_index || 0,
    completed_topics: data.completed_topics || 0,
    learning_minutes: data.learning_minutes || 0,
    learning_streak: data.learning_streak || 0,
    certificates: data.certificates || 0,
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
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');

  const userId = await getUserId();
  if (!userId) throw new Error('User session not found. Please sign in again.');

  const current = await getCurrentTopic();
  const currentIndex = current.currentIndex;
  const totalTopics = current.totalTopics;
  const completed = current.progress.completed_topics || 0;
  const learningMinutes = current.progress.learning_minutes || 0;

  const nextIndex = currentIndex < totalTopics - 1 ? currentIndex + 1 : currentIndex;
  
  const { error } = await supabase
    .from('learning_progress')
    .upsert({
      user_id: userId,
      current_topic_index: nextIndex,
      completed_topics: Math.min(totalTopics, completed + 1),
      learning_minutes: learningMinutes + 20,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });

  if (error) throw error;
}

export async function setCurrentTopicIndex(topicIndex: number) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');

  const userId = await getUserId();
  if (!userId) throw new Error('User session not found. Please sign in again.');

  const { error } = await supabase
    .from('learning_progress')
    .upsert({
      user_id: userId,
      current_topic_index: topicIndex,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });

  if (error) throw error;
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
  if (!isSupabaseConfigured || !supabase) return [];

  const { data, error } = await supabase
    .from('community_messages')
    .select('id, user_id, content, created_at')
    .order('created_at', { ascending: true })
    .limit(limit);

  if (error || !data) return [];
  return data;
}

export async function sendCommunityMessage(content: string) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.');

  const userId = await getUserId();
  if (!userId) throw new Error('User session not found. Please sign in again.');

  const { error } = await supabase
    .from('community_messages')
    .insert({
      user_id: userId,
      content,
    });

  if (error) throw error;
}

export async function getCertificateData() {
  if (!isSupabaseConfigured || !supabase) {
    return { userName: 'Learner', courseTitle: 'OpenLearning Course' };
  }

  // Fetch the latest user info directly from Supabase session
  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData?.session?.user;
  
  let userName = 'Learner';
  if (user) {
    const fullName =
      user.user_metadata?.full_name ||
      user.user_metadata?.name ||
      user.email ||
      'Learner';
    userName = fullName.split('@')[0].split(' ')[0] || 'Learner';
  }

  // Fetch the latest roadmap directly from the database
  const rm = await getRoadmap();
  const courseTitle = rm?.course_title || 'OpenLearning Course';

  return { userName, courseTitle };
}