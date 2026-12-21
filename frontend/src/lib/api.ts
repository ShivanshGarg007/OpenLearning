import { supabase } from './supabaseClient';

const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
const ENGINE_BASE_URL = import.meta.env.VITE_ENGINE_URL || 'http://localhost:8000';

export const AUTH_API_BASE = BACKEND_BASE_URL;
export const ENGINE_API_BASE = ENGINE_BASE_URL;

// Backend AI routes and the engine's roadmap endpoints require a signed-in user;
// this is the one place that reads the Supabase session so every caller sends it.
export async function getAuthHeader(): Promise<Record<string, string>> {
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function generateRoadmapFromTopic(topic: string, language?: string) {
  const res = await fetch(`${ENGINE_BASE_URL}/api/generate-roadmap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await getAuthHeader()) },
    body: JSON.stringify({ topic, language }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || data.error || 'Failed to generate roadmap');
  }

  return data;
}

export async function generateRoadmapFromUrl(url: string, language?: string) {
  const res = await fetch(`${ENGINE_BASE_URL}/api/extract-course`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(await getAuthHeader()) },
    body: JSON.stringify({ url, language }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || data.error || 'Failed to extract roadmap from URL');
  }

  return data;
}
