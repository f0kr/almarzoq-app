import { intlLocale, isArabic, t } from '@/lib/i18n';

/** Same as the web's lib/format.ts: USD, Western digits in Arabic too. */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat(intlLocale, { style: 'currency', currency: 'USD' }).format(price);
}

/** A course or chapter is free when it has no price or a price of 0. */
export function isFreePrice(price: number | null | undefined): boolean {
  return !price;
}

/** "Free" or "$12.00" — the one place price labels are decided. */
export function priceLabel(price: number | null | undefined): string {
  return isFreePrice(price) ? t.common.free : formatPrice(price!);
}

/** A chapter length as a compact "12 min" label. Null → empty string. */
export function formatMinutes(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '';
  return t.player.minutes(Math.max(1, Math.round(seconds / 60)));
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat(intlLocale).format(n);
}

/**
 * The backend sends course runtime as "1h 50m" / "45m". English keeps it;
 * Arabic gets "1 س 50 د" (the common short form for hours and minutes).
 */
export function formatDuration(raw: string | null | undefined): string {
  if (!raw) return '';
  if (!isArabic) return raw;
  const h = /(\d+)\s*h/.exec(raw)?.[1];
  const m = /(\d+)\s*m/.exec(raw)?.[1];
  return [h && `${h} س`, m && `${m} د`].filter(Boolean).join(' ') || raw;
}
