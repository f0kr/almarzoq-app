import * as SecureStore from 'expo-secure-store';
import * as Updates from 'expo-updates';
import { DevSettings, I18nManager } from 'react-native';

import { LOCALE_KEY, type Locale } from './locale';

/**
 * Set just before a direction reload and cleared once the app starts in the
 * right direction. If the app comes back up still mismatched with this flag
 * set (e.g. Expo Go, which can ignore forceRTL), we stop trying rather than
 * reload forever.
 */
const RELOAD_FLAG = 'almarzoq.directionReload';

/** Should the app reload to fix its direction? Never twice in a row. */
export function shouldFixDirection(mismatch: boolean): boolean {
  const alreadyTried = SecureStore.getItem(RELOAD_FLAG) === '1';
  if (!mismatch) {
    if (alreadyTried) SecureStore.deleteItemAsync(RELOAD_FLAG).catch(() => {});
    return false;
  }
  if (alreadyTried) {
    SecureStore.deleteItemAsync(RELOAD_FLAG).catch(() => {});
    if (__DEV__) console.warn('[i18n] layout direction did not change after reload');
    return false;
  }
  return true;
}

async function reload() {
  if (__DEV__) {
    DevSettings.reload();
    return;
  }
  await Updates.reloadAsync();
}

/**
 * Points the native layout direction at `target` and reloads so it takes
 * effect. `allowRTL(false)` matters for English on an Arabic phone: without
 * it React Native follows the device and lays English out right-to-left.
 */
export async function applyDirection(target: Locale) {
  const rtl = target === 'ar';
  I18nManager.allowRTL(rtl);
  I18nManager.forceRTL(rtl);
  SecureStore.setItem(RELOAD_FLAG, '1');
  await reload();
}

/** Saves the user's language and restarts the app in it. */
export async function setLocale(next: Locale) {
  await SecureStore.setItemAsync(LOCALE_KEY, next);
  await applyDirection(next);
}
