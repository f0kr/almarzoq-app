/**
 * Adapted from the web app (lib/i18n/plural.ts). Arabic has six plural
 * categories and the noun's form changes between them, so counted phrases
 * are functions built on these helpers rather than `${n} lessons` templates.
 */
type ArForms = {
  zero?: string;
  one: string;
  two: string;
  few: string;
  many: string;
  other: string;
};

/**
 * Arabic plural category, per CLDR. Written out rather than using
 * `Intl.PluralRules`, which Hermes (the app's JS engine) doesn't ship:
 * calling it threw at import time and took down every screen.
 */
function arCategory(n: number): keyof ArForms {
  if (!Number.isInteger(n)) return 'other';
  if (n === 0) return 'zero';
  if (n === 1) return 'one';
  if (n === 2) return 'two';
  const mod100 = Math.abs(n) % 100;
  if (mod100 >= 3 && mod100 <= 10) return 'few';
  if (mod100 >= 11 && mod100 <= 99) return 'many';
  return 'other';
}

export function arPlural(n: number, forms: ArForms): string {
  const category = arCategory(n);
  const template = forms[category] ?? forms.other;
  return template.replace('#', String(n));
}

export function enPlural(n: number, one: string, other: string): string {
  return (n === 1 ? one : other).replace('#', String(n));
}
