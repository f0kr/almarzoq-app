import { StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, scaleFontStyle, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * The handoff's type scale. Playfair Display carries every heading and the
 * wordmark; Inter carries UI text. Sizes are lifted straight from the design.
 *
 * Weight comes from the font FAMILY, never `fontWeight` — pairing a named
 * weight file with a numeric fontWeight makes Android synthesise a second
 * bolding pass on top of an already-bold face.
 */
export type ThemedTextType =
  /** Playfair 34 — auth wordmark. */
  | 'displayLg'
  /** Playfair 25 — screen titles ("Meet the masters", course title). */
  | 'title'
  /** Playfair 21 — sub-headings, app-bar wordmark, player chapter title. */
  | 'subtitle'
  /** Playfair 19 — course card titles. */
  | 'cardTitle'
  /** Playfair 17 — section headers ("In progress", "About"). */
  | 'sectionTitle'
  /** Inter 14 — body copy. */
  | 'default'
  /** Inter 13 — secondary copy, metadata. */
  | 'small'
  /** Inter 13 semibold — emphasised metadata, CTAs. */
  | 'smallBold'
  /** Inter 11 semibold — pills, badges, stat captions. */
  | 'tiny'
  | 'link'
  | 'linkPrimary'
  | 'code';

export type ThemedTextProps = TextProps & {
  type?: ThemedTextType;
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'default', themeColor, ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return (
    <Text
      style={scaleFontStyle([
        { color: theme[themeColor ?? 'text'] },
        styles[type],
        type === 'linkPrimary' && { color: theme.tint },
        style,
      ])}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  displayLg: {
    fontFamily: Fonts.display,
    fontSize: 34,
    lineHeight: 38,
  },
  title: {
    fontFamily: Fonts.display,
    fontSize: 25,
    lineHeight: 29,
  },
  subtitle: {
    fontFamily: Fonts.display,
    fontSize: 21,
    lineHeight: 26,
  },
  cardTitle: {
    fontFamily: Fonts.display,
    fontSize: 19,
    lineHeight: 24,
  },
  sectionTitle: {
    fontFamily: Fonts.display,
    fontSize: 17,
    lineHeight: 22,
  },
  default: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 21,
  },
  small: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 19,
  },
  smallBold: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 13,
    lineHeight: 19,
  },
  tiny: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 11,
    lineHeight: 15,
  },
  link: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 30,
  },
  linkPrimary: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 14,
    lineHeight: 30,
  },
  code: {
    fontFamily: Fonts.mono,
    fontSize: 12,
  },
});
