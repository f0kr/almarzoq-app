/**
 * "Atelier" design tokens.
 *
 * LIGHT mirrors the Claude Design handoff exactly (see the mobile design
 * bundle in ../almarzoq). Every value here appears literally in that file;
 * don't "improve" them without a design decision.
 *
 * DARK has no counterpart in the design system — the handoff is light-only.
 * It's derived here from the same Atelier hues: a warm brown-black ramp
 * (never a neutral or blue-grey grey), with clay and sage lightened until
 * they clear WCAG AA against the dark surfaces. Because clay is lightened,
 * primary buttons flip to dark text — hence the `onTint` token.
 *
 * Never hardcode raw hex in components; reference these instead.
 */

import '@/global.css';

export const Palette = {
  cream: '#fcfaf7',
  white: '#ffffff',
  paper: '#faf5f0',
  beige: '#ede8e4',
  /** Dashed empty-state borders, unselected radio dots, toggle-off track. */
  stone: '#d8cfc5',
  ink: '#272727',
  grey: '#4a4a4c',
  /** Placeholders, locked chapter titles, chevrons. */
  mute: '#a09a93',
  clay: '#9c6349',
  clayTint: '#f4ece6',
  tan: '#b47a5f',
  sage: '#839c49',
  sagePale: '#f2f5ea',
  sageDeep: '#3f4a20',
} as const;

/** Brand gradients (mirror the design handoff's avatar/thumbnail fills). */
export const Gradients = {
  brand: [Palette.clay, Palette.sage] as const,
  warm: [Palette.tan, Palette.clay] as const,
  cover: [Palette.tan, Palette.sagePale, Palette.paper] as const,
} as const;

export const Colors = {
  light: {
    background: Palette.cream,
    /** Card / sheet surface. The design uses pure white on cream. */
    backgroundElement: Palette.white,
    /** Recessed chips: chapter number bubbles, the "Master" badge. */
    backgroundAlt: Palette.paper,
    /** Tinted selected surface: category badge, active tab pill. */
    backgroundSelected: Palette.clayTint,
    text: Palette.ink,
    textSecondary: Palette.grey,
    textMuted: Palette.mute,
    border: Palette.beige,
    borderStrong: Palette.stone,
    tint: Palette.clay,
    tintStrong: Palette.tan,
    /** Text/icons drawn on top of `tint` as a fill. */
    onTint: Palette.white,
    success: Palette.sage,
    successSurface: Palette.sagePale,
    /** Form + auth errors. The handoff has no error state; this is ours. */
    danger: '#c0392b',
    toastBackground: Palette.ink,
    toastText: Palette.cream,
  },
  dark: {
    background: '#1a1714',
    backgroundElement: '#231f1a',
    backgroundAlt: '#2b2620',
    backgroundSelected: '#2f2119',
    text: '#f4ede5',
    textSecondary: '#c4b8aa',
    textMuted: '#918578',
    border: '#37302a',
    borderStrong: '#4a4139',
    tint: '#cd8f6c',
    tintStrong: '#e0a884',
    onTint: '#241a14',
    success: '#a6c065',
    successSurface: '#222a17',
    danger: '#e8897c',
    toastBackground: '#f4ede5',
    toastText: '#1a1714',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/**
 * Playfair Display carries the Atelier voice (headings, wordmark); Inter is
 * the UI face. Weights match the families loaded in `app/_layout.tsx` — a
 * name not loaded there renders as a system fallback, silently.
 */
export const Fonts = {
  display: 'PlayfairDisplay_600SemiBold',
  displayItalic: 'PlayfairDisplay_600SemiBold_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemibold: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
  mono: 'monospace',
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Corner radii used by the handoff, by element class. */
export const Radius = {
  chip: 999,
  field: 14,
  chapter: 13,
  tile: 16,
  card: 18,
  banner: 20,
} as const;

export const BottomTabInset = 88;
export const MaxContentWidth = 800;
