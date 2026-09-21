import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getUserDisplayInfo() {
  try {
    const raw = localStorage.getItem('user');
    if (!raw) {
      return { firstName: 'Learner', email: '' };
    }

    const parsed = JSON.parse(raw);
    const fullName =
      parsed.user_metadata?.full_name ||
      parsed.user_metadata?.name ||
      parsed.email ||
      'Learner';

    const firstName = fullName.split('@')[0].split(' ')[0] || 'Learner';

    return {
      firstName,
      email: parsed.email || '',
    };
  } catch {
    return { firstName: 'Learner', email: '' };
  }
}

export function toTitle(value: string | undefined | null) {
  if (!value) return 'Topic';
  return String(value)
    .replace(/[-_]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
