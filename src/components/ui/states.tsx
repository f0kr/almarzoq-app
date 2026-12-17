import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useOnline } from '@/hooks/use-online';
import { useTheme } from '@/hooks/use-theme';
import { isNetworkError } from '@/lib/api';
import { t } from '@/lib/i18n';

/**
 * A spinner, unless the phone is offline: then nothing can load (queries
 * pause until the connection returns), so say that instead of spinning.
 */
export function LoadingState() {
  const theme = useTheme();
  const online = useOnline();
  if (!online) return <OfflineState />;
  return (
    <View style={styles.center}>
      <ActivityIndicator color={theme.tint} size="large" />
    </View>
  );
}

/** Nothing to show because there's no connection. Loads by itself once back online. */
export function OfflineState({ onRetry }: { onRetry?: () => void }) {
  const theme = useTheme();
  return (
    <View style={styles.center}>
      <View style={[styles.offlineIcon, { backgroundColor: theme.backgroundSelected }]}>
        <Ionicons name="cloud-offline-outline" size={30} color={theme.tint} />
      </View>
      <ThemedText type="sectionTitle" style={styles.text}>
        {t.common.offlineTitle}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.text}>
        {t.common.offlineBody}
      </ThemedText>
      {onRetry && (
        <View style={styles.action}>
          <Button title={t.common.tryAgain} variant="secondary" onPress={onRetry} />
        </View>
      )}
    </View>
  );
}

/**
 * A failed load. Connection failures (offline, timeout, server unreachable)
 * get the offline treatment rather than a generic "something went wrong".
 */
export function ErrorState({
  message,
  onRetry,
  error,
}: {
  message: string;
  onRetry?: () => void;
  error?: unknown;
}) {
  const online = useOnline();
  if (!online || isNetworkError(error)) return <OfflineState onRetry={onRetry} />;
  return (
    <View style={styles.center}>
      <ThemedText type="sectionTitle" style={styles.text}>
        {t.common.somethingWentWrong}
      </ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.text}>
        {message}
      </ThemedText>
      {onRetry && (
        <View style={styles.action}>
          <Button title={t.common.tryAgain} variant="secondary" onPress={onRetry} />
        </View>
      )}
    </View>
  );
}

/**
 * The handoff draws every "nothing here" case the same way: a dashed stone
 * outline with centred text: a title, an optional line of grey body copy
 * (the web's empty-state wording), and an optional clay action.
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
      <ThemedText style={[styles.dashedTitle, { color: theme.text }]}>{title}</ThemedText>
      {subtitle ? (
        <ThemedText style={[styles.dashedText, { color: theme.textSecondary }]}>{subtitle}</ThemedText>
      ) : null}
      {actionLabel && onAction ? (
        <ThemedText
          onPress={onAction}
          accessibilityRole="button"
          style={[styles.dashedAction, { color: theme.tint }]}>
          {actionLabel}
        </ThemedText>
      ) : null}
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
  offlineIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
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
    gap: Spacing.one,
    alignItems: 'center',
  },
  dashedTitle: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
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
    marginTop: Spacing.one,
  },
});
