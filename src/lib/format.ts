/** Mirrors the web app's lib/format.ts — USD currency. */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price);
}

/** A chapter length as a compact "12 min" label. Null → empty string. */
export function formatMinutes(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '';
  const mins = Math.max(1, Math.round(seconds / 60));
  return `${mins} min`;
}
