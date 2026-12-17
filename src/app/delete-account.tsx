import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';
import { useDeleteAccount } from '@/lib/queries';
import { useSession } from '@/lib/session';

/**
 * Permanent account deletion (required by Google Play and the App Store for
 * apps with sign-up). Same rules as the website's DELETE /api/account:
 * password accounts re-enter their password, Google-only accounts confirm.
 * Teacher and journal-author accounts get the server's "contact us" message.
 */
export default function DeleteAccountScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useSession();
  const remove = useDeleteAccount();

  // Unknown (older /me) is treated as "has a password": the server decides.
  const hasPassword = user?.hasPassword !== false;
  const [password, setPassword] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onSubmit() {
    if (hasPassword && !password) {
      setError(t.account.passwordRequired);
      return;
    }
    setError(null);
    Alert.alert(t.account.confirmTitle, t.account.confirmBody, [
      { text: t.account.cancel, style: 'cancel' },
      {
        text: t.account.deleteAction,
        style: 'destructive',
        onPress: () =>
          remove.mutate(hasPassword ? password : undefined, {
            onSuccess: async () => {
              await signOut();
              Alert.alert(t.account.deleted);
            },
            onError: (err) => setError(err.message),
          }),
      },
    ]);
  }

  return (
    <ThemedView style={styles.container}>
      <ScreenHeader title={t.account.deleteTitle} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}
          keyboardShouldPersistTaps="handled">
          <ThemedText themeColor="textSecondary">{t.account.deleteLede}</ThemedText>

          <View
            style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
            <ThemedText type="sectionTitle">{t.account.whatDeleted}</ThemedText>
            {t.account.deletedItems.map((item) => (
              <View key={item} style={styles.bullet}>
                <Ionicons name="close-circle-outline" size={16} color={theme.danger} style={styles.bulletIcon} />
                <ThemedText type="small" style={styles.flex}>
                  {item}
                </ThemedText>
              </View>
            ))}
            <ThemedText type="sectionTitle" style={styles.kept}>
              {t.account.whatKept}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {t.account.keptBody}
            </ThemedText>
          </View>

          <View style={[styles.warning, { borderColor: theme.danger }]}>
            <Ionicons name="warning-outline" size={18} color={theme.danger} />
            <ThemedText type="small" style={[styles.flex, { color: theme.danger }]}>
              {t.account.irreversible}
            </ThemedText>
          </View>

          {hasPassword ? (
            <TextField
              label={t.account.passwordLabel}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="current-password"
            />
          ) : (
            <ThemedText type="small" themeColor="textSecondary">
              {t.account.googleHint}
            </ThemedText>
          )}

          <Pressable
            onPress={() => setConfirmed((v) => !v)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: confirmed }}
            style={styles.checkRow}>
            <Ionicons
              name={confirmed ? 'checkbox' : 'square-outline'}
              size={20}
              color={confirmed ? theme.danger : theme.textMuted}
            />
            <ThemedText type="small" style={styles.flex}>
              {t.account.confirmCheckbox}
            </ThemedText>
          </Pressable>

          {error && (
            <ThemedText type="small" themeColor="danger">
              {error}
            </ThemedText>
          )}

          <Button
            title={t.account.deleteButton}
            variant="danger"
            onPress={onSubmit}
            loading={remove.isPending}
            disabled={!confirmed}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, gap: Spacing.three },
  card: { borderRadius: Radius.card, borderWidth: 1, padding: Spacing.three, gap: Spacing.two },
  bullet: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  bulletIcon: { marginTop: 2 },
  kept: { marginTop: Spacing.two },
  warning: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radius.tile,
    padding: Spacing.three,
  },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
