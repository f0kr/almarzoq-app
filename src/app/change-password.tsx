import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Toast } from '@/components/ui/toast';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useToast } from '@/hooks/use-toast';
import { t } from '@/lib/i18n';
import { useChangePassword } from '@/lib/queries';
import { useSession } from '@/lib/session';

/**
 * Change (or, for Google-only accounts, set) the password via the web's
 * PATCH /api/profile/password. The server skips the current-password check
 * for accounts with no password yet.
 */
export default function ChangePasswordScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { user, updateUser } = useSession();
  const change = useChangePassword();

  // /me may not say whether a password exists yet; then the student can tick
  // "I signed up with Google" to hide the current-password field.
  const knownNoPassword = user?.hasPassword === false;
  const [noPassword, setNoPassword] = useState(knownNoPassword);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);

  function onSubmit() {
    let problem: string | null = null;
    if (!noPassword && !current) problem = t.profile.currentRequired;
    else if (next.length < 8) problem = t.profile.passwordMin;
    else if (next !== confirm) problem = t.profile.passwordsMismatch;
    setError(problem);
    if (problem) return;

    change.mutate(
      { currentPassword: noPassword ? undefined : current, newPassword: next },
      {
        onSuccess: () => {
          updateUser({ hasPassword: true });
          toast.show(t.profile.passwordUpdated);
          setTimeout(() => router.back(), 700);
        },
        onError: (err) => setError(err.message),
      },
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScreenHeader title={t.profile.security} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}
          keyboardShouldPersistTaps="handled">
          {noPassword ? (
            <ThemedText themeColor="textSecondary">{t.profile.googleNoPassword}</ThemedText>
          ) : (
            <TextField
              label={t.profile.currentPassword}
              value={current}
              onChangeText={setCurrent}
              secureTextEntry
              autoComplete="current-password"
            />
          )}

          {!knownNoPassword && (
            <Pressable
              onPress={() => setNoPassword((v) => !v)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: noPassword }}
              style={styles.checkRow}>
              <Ionicons
                name={noPassword ? 'checkbox' : 'square-outline'}
                size={20}
                color={noPassword ? theme.tint : theme.textMuted}
              />
              <ThemedText type="small" themeColor="textSecondary" style={styles.flex}>
                {t.profile.noPasswordYet}
              </ThemedText>
            </Pressable>
          )}

          <View style={styles.gap}>
            <TextField
              label={t.profile.newPassword}
              value={next}
              onChangeText={setNext}
              secureTextEntry
              autoComplete="new-password"
            />
            <TextField
              label={t.profile.confirmNewPassword}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              autoComplete="new-password"
              onSubmitEditing={onSubmit}
              returnKeyType="go"
            />
          </View>

          {error && (
            <ThemedText type="small" themeColor="danger">
              {error}
            </ThemedText>
          )}

          <Button title={t.profile.updatePassword} onPress={onSubmit} loading={change.isPending} />
        </ScrollView>
      </KeyboardAvoidingView>
      <Toast message={toast.message} bottomOffset={insets.bottom + Spacing.five} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, gap: Spacing.three },
  gap: { gap: Spacing.three },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
