/**
 * Remembers where the student stopped in each chapter, on this device, so
 * reopening a lesson picks up where it left off. Positions near the start or
 * the end aren't worth resuming and are cleared instead.
 */
import * as SecureStore from 'expo-secure-store';

const key = (chapterId: string) => `almarzoq.pos.${chapterId.replace(/[^A-Za-z0-9._-]/g, '_')}`;

export function getResumePosition(chapterId: string): number {
  try {
    const raw = SecureStore.getItem(key(chapterId));
    const value = raw ? Number(raw) : 0;
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

export function saveResumePosition(chapterId: string, seconds: number, duration: number) {
  const nearStart = seconds < 10;
  const nearEnd = duration > 0 && duration - seconds < 15;
  if (nearStart || nearEnd) {
    SecureStore.deleteItemAsync(key(chapterId)).catch(() => {});
  } else {
    SecureStore.setItemAsync(key(chapterId), String(Math.floor(seconds))).catch(() => {});
  }
}
