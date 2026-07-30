import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function LoadingState() {
  const theme = useTheme();
  return (
    <View style={styles.center}>
      <ActivityIndicator color={theme.tint} size="large" />
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <ThemedText type="sectionTitle" style={styles.text}>
        Something went wrong
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.text}>
        {message}
      </ThemedText>
      {onRetry && (
        <View style={styles.action}>
          <Button title="Try again" variant="secondary" onPress={onRetry} />
        </View>
      )}
    </View>
  );
}

/**
 * The handoff draws every "nothing here" case the same way: a dashed stone
 * outline with one line of grey text, optionally ending in a clay action.
 * It sits inline in the list, not centred in the viewport.
 */
export function EmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const theme = useTheme();

  return (
    <View style={[styles.dashed, { borderColor: theme.borderStrong }]}>
      <ThemedText style={[styles.dashedText, { color: theme.textSecondary }]}>
        {title}
        {subtitle ? ` — ${subtitle}` : ''}
        {actionLabel && onAction ? ' ' : ''}
        {actionLabel && onAction ? (
          <ThemedText
            onPress={onAction}
            style={[styles.dashedAction, { color: theme.tint }]}>
            {actionLabel}
          </ThemedText>
        ) : null}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
  },
  text: {
    textAlign: 'center',
  },
  action: {
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.five,
  },
  dashed: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: Radius.tile,
    padding: Spacing.four,
  },
  dashedText: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  dashedAction: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 13,
  },
});
