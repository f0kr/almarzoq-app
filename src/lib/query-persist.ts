/**
 * Saves the TanStack Query cache to a file, so the app opens on the last
 * content it showed instead of a spinner. Restored data counts as stale, so
 * every screen still refetches in the background and swaps in fresh data.
 */
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import type { Query } from '@tanstack/react-query';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';
import Constants from 'expo-constants';
import { File, Paths } from 'expo-file-system';

import { locale } from '@/lib/i18n/locale';

/** How long a saved cache stays usable; older ones are thrown away. */
export const PERSIST_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const FILE_NAME = 'query-cache.json';

function cacheFile() {
  return new File(Paths.document, FILE_NAME);
}

// A tiny AsyncStorage-shaped store over one file. Every failure is swallowed:
// a broken cache must never stop the app from starting, it just loads fresh.
const fileStorage = {
  async getItem(_key: string): Promise<string | null> {
    try {
      const file = cacheFile();
      return file.exists ? await file.text() : null;
    } catch {
      return null;
    }
  },
  async setItem(_key: string, value: string): Promise<void> {
    try {
      cacheFile().write(value);
    } catch {
      // Disk full or similar: skip this save.
    }
  },
  async removeItem(_key: string): Promise<void> {
    try {
      const file = cacheFile();
      if (file.exists) file.delete();
    } catch {
      // Nothing to remove.
    }
  },
};

const persister = createAsyncStoragePersister({
  storage: fileStorage,
  key: 'almarzoq.query-cache',
  // Saving on every change would be wasteful; at most once a second.
  throttleTime: 1000,
});

/** Chapter payloads carry playback details; always fetch those live. */
function shouldPersist(query: Query): boolean {
  return query.state.status === 'success' && query.queryKey[0] !== 'chapter';
}

export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister,
  maxAge: PERSIST_MAX_AGE,
  // A new app version or language starts from a clean cache: the shapes or
  // the translated server text may differ.
  buster: `${Constants.expoConfig?.version ?? '0'}:${locale}`,
  dehydrateOptions: { shouldDehydrateQuery: shouldPersist },
};

/** Forget the saved cache (sign-out / account switch). */
export function clearPersistedCache() {
  return persister.removeClient();
}
