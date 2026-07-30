/**
 * Device-local "favourite" (liked) courses. Persisted with expo-secure-store,
 * kept in memory for synchronous reads, and observable so any mounted heart
 * updates when toggled. No backend — intentionally per Phase-1 scope.
 */
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';

const KEY = 'almarzoq.favourites';

let ids: Set<string> | null = null;
let loading: Promise<Set<string>> | null = null;
const listeners = new Set<() => void>();

function load(): Promise<Set<string>> {
  if (ids) return Promise.resolve(ids);
  if (!loading) {
    loading = SecureStore.getItemAsync(KEY)
      .then((raw) => {
        ids = new Set<string>(raw ? (JSON.parse(raw) as string[]) : []);
        return ids;
      })
      .catch(() => {
        ids = new Set<string>();
        return ids;
      });
  }
  return loading;
}

function persist() {
  SecureStore.setItemAsync(KEY, JSON.stringify([...(ids ?? [])])).catch(() => {});
}

function emit() {
  listeners.forEach((listener) => listener());
}

export function isFavourite(id: string): boolean {
  return ids?.has(id) ?? false;
}

export async function toggleFavourite(id: string): Promise<void> {
  const set = await load();
  if (set.has(id)) set.delete(id);
  else set.add(id);
  emit();
  persist();
}

/** Reactive hook for a single course's favourite state. */
export function useFavourite(id: string): { liked: boolean; toggle: () => void } {
  const [liked, setLiked] = useState(() => isFavourite(id));

  useEffect(() => {
    let active = true;
    const sync = () => active && setLiked(isFavourite(id));
    load().then(sync);
    listeners.add(sync);
    return () => {
      active = false;
      listeners.delete(sync);
    };
  }, [id]);

  return { liked, toggle: () => toggleFavourite(id) };
}
