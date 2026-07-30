/**
 * Device-local user preferences. Same shape as `favourites.ts`: persisted with
 * expo-secure-store, cached in memory for synchronous reads, and observable so
 * every mounted control stays in sync. No backend — per Phase-1 scope the
 * notifications switch is a local setting only.
 */
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';

const KEY = 'almarzoq.preferences';

type Preferences = { notifications: boolean };

const DEFAULTS: Preferences = { notifications: true };

let prefs: Preferences | null = null;
let loading: Promise<Preferences> | null = null;
const listeners = new Set<() => void>();

function load(): Promise<Preferences> {
  if (prefs) return Promise.resolve(prefs);
  if (!loading) {
    loading = SecureStore.getItemAsync(KEY)
      .then((raw) => {
        prefs = raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Preferences>) } : DEFAULTS;
        return prefs;
      })
      .catch(() => {
        prefs = DEFAULTS;
        return prefs;
      });
  }
  return loading;
}

function persist() {
  SecureStore.setItemAsync(KEY, JSON.stringify(prefs ?? DEFAULTS)).catch(() => {});
}

/** Reactive hook for one boolean preference. */
export function usePreference(key: keyof Preferences): {
  value: boolean;
  toggle: () => void;
} {
  const [value, setValue] = useState(() => prefs?.[key] ?? DEFAULTS[key]);

  useEffect(() => {
    let active = true;
    const sync = () => active && setValue(prefs?.[key] ?? DEFAULTS[key]);
    load().then(sync);
    listeners.add(sync);
    return () => {
      active = false;
      listeners.delete(sync);
    };
  }, [key]);

  const toggle = () => {
    load().then((current) => {
      prefs = { ...current, [key]: !current[key] };
      listeners.forEach((listener) => listener());
      persist();
    });
  };

  return { value, toggle };
}
