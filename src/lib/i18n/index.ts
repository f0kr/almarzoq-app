import { I18nManager } from 'react-native';

import { ar } from './dictionaries/ar';
import { en, type Dictionary } from './dictionaries/en';
import { isArabic, locale, type Locale } from './locale';

export { setLocale } from './direction';
export { fontScale, intlLocale, isArabic, locale, locales, type Locale } from './locale';
export type { Dictionary };

/** The active dictionary. Constant for the JS session; see ./locale.ts. */
export const t: Dictionary = isArabic ? ar : en;

/** Language names are always written in their own script. */
export const localeNames: Record<Locale, string> = { en: 'English', ar: 'العربية' };

/**
 * Hook form of the above, so components read `const { t } = useI18n()` and
 * keep working if live switching (without a reload) is ever added.
 */
export function useI18n() {
  return { t, locale, isRTL: I18nManager.isRTL };
}
