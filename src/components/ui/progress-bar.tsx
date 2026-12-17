import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';

export function ProgressBar({ value }: { value: number }) {
  const theme = useTheme();
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const complete = clamped >= 100;
  const fill = complete ? theme.success : theme.tint;

  return (
    <View style={styles.wrapper}>
      <View style={[styles.track, { backgroundColor: theme.border }]}>
        <View style={[styles.fill, { width: `${clamped}%`, backgroundColor: fill }]} />
      </View>
      <ThemedText style={[styles.label, { color: complete ? theme.success : theme.textSecondary }]}>
        {complete ? t.courseCard.completed : t.courseCard.percentComplete(clamped)}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 5,
  },
  track: {
    height: 6,
    borderRadius: Radius.chip,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.chip,
  },
  label: {
    fontFamily: Fonts.sans,
    fontSize: 11.5,
  },
});
