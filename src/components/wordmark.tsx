import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * The "Almrzoq" brand wordmark — serif, with the "mrzoq" stem italicised in the
 * brand tint, matching the design handoff. Optional tagline underneath.
 */
export function Wordmark({ tagline, size = 34 }: { tagline?: string; size?: number }) {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      <ThemedText style={[styles.brand, { fontSize: size, lineHeight: size * 1.1 }]}>
        Al
        <ThemedText style={[styles.brand, styles.italic, { fontSize: size, color: theme.tint }]}>
          mrzoq
        </ThemedText>
      </ThemedText>
      {tagline && (
        <ThemedText type="small" themeColor="textSecondary">
          {tagline}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.one },
  brand: {
    fontFamily: Fonts?.serif,
    fontWeight: '600',
  },
  italic: {
    fontStyle: 'italic',
  },
});
