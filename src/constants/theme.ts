/**
 * "Atelier" design tokens — mirror the web app's palette
 * (app/globals.css in ../almarzoq). Keep in sync with that file;
 * never hardcode raw hex in components, reference these instead.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Palette = {
  cream: '#fcfaf7',
  paper: '#faf5f0',
  beige: '#ede8e4',
  ink: '#272727',
  grey: '#4a4a4c',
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
    text: Palette.ink,
    background: Palette.cream,
    backgroundElement: Palette.paper,
    backgroundSelected: Palette.clayTint,
    textSecondary: Palette.grey,
    tint: Palette.clay,
    border: Palette.beige,
  },
  dark: {
    text: '#f3ece6',
    background: '#1b1815',
    backgroundElement: '#26221e',
    backgroundSelected: '#332b25',
    textSecondary: '#b5aa9f',
    tint: Palette.tan,
    border: '#3a332c',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
