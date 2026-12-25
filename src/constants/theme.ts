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


import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';

import { fontScale, isArabic } from '@/lib/i18n/locale';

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
  /** Quieter, darker sage and clay for the player's buttons. */
  sageMuted: '#66783a',
  clayDeep: '#7f4f39',
} as const;

/**
 * Fixed colours for things drawn over photos or video, which look the same in
 * both themes: scrims, the frosted pill buttons on cover images, the video
 * letterbox and the switch knob.
 */
export const Overlay = {
  /** Warm near-black used for photo scrims. */
  scrim: 'rgba(31,29,27,0.82)',
  scrimLight: 'rgba(31,29,27,0.42)',
  scrimClear: 'rgba(31,29,27,0)',
  /** Cream "frosted" pill on top of cover images (back, like, badges). */
  frost: 'rgba(252,250,247,0.92)',
  /** The player letterbox: always dark, in either theme. */
  letterbox: '#26231f',
  onLetterbox: 'rgba(252,250,247,0.7)',
  knob: '#ffffff',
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
    /** `background` at zero alpha, for fading artwork into the page. */
    backgroundClear: 'rgba(252,250,247,0)',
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
    /** Player buttons: "Completed" and "Next lesson". */
    playerDone: Palette.sageMuted,
    playerNext: Palette.clayDeep,
    /** Form + auth errors. The handoff has no error state; this is ours. */
    danger: '#c0392b',
    toastBackground: Palette.ink,
    toastText: Palette.cream,
  },
  dark: {
    background: '#1a1714',
    backgroundClear: 'rgba(26,23,20,0)',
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
    playerDone: '#8a9f57',
    playerNext: '#b8805f',
    danger: '#e8897c',
    toastBackground: '#f4ede5',
    toastText: '#1a1714',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/**
 * Playfair Display carries the Atelier voice (headings, wordmark); Inter is
 * the UI face. Neither has Arabic glyphs, so in Arabic every family maps to
 * Alexandria (the web's only Arabic face), which has no italic: the italic
 * accent becomes an upright semibold, coloured by the caller as before.
 *
 * The locale is fixed for a JS session (a language switch reloads the app),
 * so this resolves once at import and StyleSheets can keep using it.
 * Names must match the families loaded in `app/_layout.tsx`.
 */
const LatinFonts = {
  display: 'PlayfairDisplay_600SemiBold',
  displayItalic: 'PlayfairDisplay_600SemiBold_Italic',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemibold: 'Inter_600SemiBold',
  sansBold: 'Inter_700Bold',
  mono: 'monospace',
} as const;

const ArabicFonts = {
  display: 'Alexandria_600SemiBold',
  displayItalic: 'Alexandria_600SemiBold',
  sans: 'Alexandria_400Regular',
  sansMedium: 'Alexandria_500Medium',
  sansSemibold: 'Alexandria_600SemiBold',
  sansBold: 'Alexandria_700Bold',
  mono: 'monospace',
} as const;

export const Fonts: Record<keyof typeof LatinFonts, string> = isArabic ? ArabicFonts : LatinFonts;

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


/**
 * Applies the Arabic font-size scale (see `fontScale` in lib/i18n/locale.ts)
 * to a text style. A no-op in English. Line heights are left alone on
 * purpose: Arabic script needs the extra room.
 */
export function scaleFontStyle<T extends StyleProp<TextStyle>>(style: T): T | TextStyle {
  if (fontScale === 1) return style;
  const flat = StyleSheet.flatten(style) as TextStyle | undefined;
  if (!flat?.fontSize) return style;
  return { ...flat, fontSize: Math.round(flat.fontSize * fontScale * 10) / 10 };
}
