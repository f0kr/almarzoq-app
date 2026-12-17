/**
 * The app's language, resolved ONCE per JS session.
 *
 * Switching between English and Arabic also flips the layout direction, and
 * React Native only applies a direction change after a reload. So a language
 * switch always persists the choice and reloads, which means everything else
 * (dictionary, font families, Intl formatting) can read these values as
 * plain module constants instead of threading a context through every
 * StyleSheet.
 *
 * Order: the user's saved choice → the device language → English.
 * This file must stay free of React and theme imports (theme.ts imports it).
 */
import { getLocales } from 'expo-localization';
import * as SecureStore from 'expo-secure-store';
import { I18nManager } from 'react-native';

export const locales = ['en', 'ar'] as const;
export type Locale = (typeof locales)[number];

export const LOCALE_KEY = 'almarzoq.locale';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

function readSavedLocale(): Locale | null {
  try {
    const saved = SecureStore.getItem(LOCALE_KEY);
    return isLocale(saved) ? saved : null;
  } catch {
    return null;
  }
}

function deviceLocale(): Locale {
  const code = getLocales()[0]?.languageCode?.toLowerCase();
  return code === 'ar' ? 'ar' : 'en';
}

export const locale: Locale = readSavedLocale() ?? deviceLocale();
export const isArabic = locale === 'ar';

/**
 * Alexandria reads larger than Inter at the same size. The web shrinks it
 * with `size-adjust: 88%` (the value the user picked); we scale font sizes
 * by the same factor whenever the Arabic face is in use.
 */
export const fontScale = isArabic ? 0.88 : 1;

/** BCP 47 tag for Intl. Arabic keeps Western digits, same as the web. */
export const intlLocale = isArabic ? 'ar-u-nu-latn' : 'en-US';

/** True when the native layout direction doesn't match the locale yet. */
export function directionMismatch(): boolean {
  return I18nManager.isRTL !== isArabic;
}
