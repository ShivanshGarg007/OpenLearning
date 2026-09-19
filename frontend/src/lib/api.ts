const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
const ENGINE_BASE_URL = import.meta.env.VITE_ENGINE_URL || 'http://localhost:8000';

export const AUTH_API_BASE = BACKEND_BASE_URL;
export const ENGINE_API_BASE = ENGINE_BASE_URL;

export async function generateRoadmapFromTopic(topic: string, language?: string) {
  const res = await fetch(`${ENGINE_BASE_URL}/api/generate-roadmap`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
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
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, language }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || data.error || 'Failed to extract roadmap from URL');
  }

  return data;
}
