import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Palette, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function ProgressBar({ value }: { value: number }) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const complete = clamped >= 100;
  const fill = complete ? Palette.sage : theme.tint;

  return (
    <View style={styles.wrapper}>
      <View style={[styles.track, { backgroundColor: theme.border }]}>
        <View style={[styles.fill, { width: `${clamped}%`, backgroundColor: fill }]} />
      </View>
      <ThemedText type="small" style={{ color: fill }}>
        {complete ? 'Completed' : `${clamped}% complete`}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.two,
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
});
