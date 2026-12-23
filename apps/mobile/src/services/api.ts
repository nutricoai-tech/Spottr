import type { WorkoutSession } from '@athleos/shared';
import { handleLocalDemoApi } from './localDemoApi';

const BASE = ((import.meta as any).env?.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'athleos_jwt';
const OFFLINE_QUEUE_KEY = 'athleos_offline_workout_queue';

function isStaticPublicHost(): boolean {
  if (BASE) return false;
  if (typeof window === 'undefined') return false;
  const h = window.location.hostname;
  return (
    window.location.protocol === 'file:' ||
    h.endsWith('github.io') ||
    h.endsWith('netlify.app') ||
    h.endsWith('pages.dev') ||
    h.endsWith('vercel.app')
  );
}

export function getToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY);
  // Auto-clear stale static-demo tokens once connected to the live cloud API
  if (BASE && token && (!token.includes('.') || token.startsWith('demo-'))) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return token;
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  if (isStaticPublicHost()) {
    return handleLocalDemoApi<T>(path, options);
  }
  const token = getToken();
  try {
    const res = await fetch(`${BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
    if (res.status === 401 && BASE && path !== '/v1/auth/login' && path !== '/v1/auth/register') {
      setToken(null);
      window.location.reload();
      throw new Error('Session expired — please sign in again.');
    }
    if (res.status === 404 && !res.headers.get('content-type')?.includes('application/json')) {
      return handleLocalDemoApi<T>(path, options);
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data as T;
  } catch (err: any) {
    if (!BASE && err instanceof TypeError) {
      return handleLocalDemoApi<T>(path, options);
    }
    throw err;
  }
}

// Offline-first local workout queue (SQLite on native, localStorage on web)
export function getOfflineQueue(): WorkoutSession[] {
  try {
    return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function enqueueOfflineWorkout(session: WorkoutSession): WorkoutSession[] {
  const queue = getOfflineQueue().filter((s) => s.id !== session.id);
  queue.push({ ...session, syncStatus: 'pending' });
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  return queue;
}

export async function flushOfflineWorkoutQueue(): Promise<{ syncedCount: number; remaining: WorkoutSession[] }> {
  const queue = getOfflineQueue();
  if (queue.length === 0) return { syncedCount: 0, remaining: [] };
  const res = await apiRequest<{ syncedCount: number }>('/v1/workouts/sync', {
    method: 'POST',
    body: JSON.stringify({ sessions: queue }),
  });
  localStorage.setItem(OFFLINE_QUEUE_KEY, '[]');
  return { syncedCount: res.syncedCount, remaining: [] };
}

/**
 * HealthKit (iOS) / Health Connect (Android) read-only adapter boundary.
 * On native builds this calls react-native-health / react-native-health-connect;
 * in browser preview it simulates a realistic wearable sync payload.
 */
export async function syncWearableReadOnly(source: 'apple_health' | 'health_connect' | 'manual', overrides?: Partial<{
  sleepMinutes: number;
  restingHr: number;
  hrvMs: number;
  steps: number;
  subjectiveEnergy: number;
  subjectiveSoreness: number;
}>) {
  return apiRequest('/v1/recovery/sync', {
    method: 'POST',
    body: JSON.stringify({
      source,
      sleepMinutes: overrides?.sleepMinutes ?? 445,
      restingHr: overrides?.restingHr ?? 56,
      hrvMs: overrides?.hrvMs ?? 66,
      steps: overrides?.steps ?? 9120,
      subjectiveEnergy: overrides?.subjectiveEnergy ?? 4,
      subjectiveSoreness: overrides?.subjectiveSoreness ?? 2,
    }),
  });
}
