import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * The "Almrzoq" brand wordmark — Playfair Display, with the "mrzoq" stem set
 * in italic clay. Note the spelling: the design mock reads "Almarzoq", but the
 * real brand drops the first "a" (cf. almrzoq.academy, t.me/AlmrzoqAcademy).
 *
 * `size` 34 is the auth lockup; 21 is the in-app bar.
 */
export function Wordmark({ tagline, size = 34 }: { tagline?: string; size?: number }) {
  const theme = useTheme();

  return (
    <View style={styles.wrap}>
      <ThemedText style={{ fontFamily: Fonts.display, fontSize: size, lineHeight: size * 1.16 }}>
        Al
        <ThemedText
          style={{ fontFamily: Fonts.displayItalic, fontSize: size, color: theme.tint }}>
          mrzoq
        </ThemedText>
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
