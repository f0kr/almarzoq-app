import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { isArabic } from '@/lib/i18n';

/**
 * The brand wordmark, the full name as on the web: "Al·mrzoq Academy" in
 * Playfair (stem italic, clay), or "أكاديمية ال·مرزوق" in Alexandria for
 * Arabic. Note the spelling: the real brand drops the first "a" of
 * "Almarzoq" (cf. almrzoq.academy).
 *
 * `size` 34 is the auth lockup; 17 is the in-app bar.
 */
export function Wordmark({ tagline, size = 34 }: { tagline?: string; size?: number }) {
  const theme = useTheme();
  const [before, prefix, stem, after] = isArabic
    ? ['أكاديمية ', 'ال', 'مرزوق', '']
    : ['', 'Al', 'mrzoq', ' Academy'];

  return (
    <View style={styles.wrap}>
      <ThemedText
        accessibilityRole="header"
        style={{ fontFamily: Fonts.display, fontSize: size, lineHeight: size * 1.3 }}>
        {before}
        {prefix}
        <ThemedText style={{ fontFamily: Fonts.displayItalic, fontSize: size, color: theme.tint }}>
          {stem}
        </ThemedText>
        {after}
      </ThemedText>
      {tagline && (
        <ThemedText themeColor="textSecondary" style={styles.tagline}>
          {tagline}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  tagline: { fontSize: 14 },
});
