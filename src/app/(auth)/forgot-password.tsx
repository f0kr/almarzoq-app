import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Fonts, Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { t } from '@/lib/i18n';

export default function ForgotPasswordScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const canSubmit = email.trim().length > 0 && !submitting;

  async function onSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      await api.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.somethingWentWrong);
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.success}>
          <ThemedText type="title" style={styles.successEmoji}>
            📬
          </ThemedText>
          <ThemedText type="subtitle" style={styles.centerText}>
            {t.auth.checkEmail}
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.centerText}>
            {t.auth.resetSentA} {email.trim()}
            {t.auth.resetSentB}
          </ThemedText>
          <View style={styles.successAction}>
            <Button title={t.auth.backToSignIn} onPress={() => router.back()} />
          </View>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingTop: insets.top + Spacing.six, paddingBottom: insets.bottom + Spacing.five },
          ]}
          keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <ThemedText style={styles.heading}>{t.auth.forgotTitle}</ThemedText>
            <ThemedText themeColor="textSecondary">
              {t.auth.forgotSubtitle}
            </ThemedText>
          </View>

          <View style={styles.form}>
            <TextField
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder={t.auth.email}
              editable={!submitting}
              onSubmitEditing={() => canSubmit && onSubmit()}
              returnKeyType="go"
            />

            {error && (
              <ThemedText type="small" themeColor="danger">
                {error}
              </ThemedText>
            )}

            <Button
              title={t.auth.sendResetLink}
              onPress={onSubmit}
              loading={submitting}
              disabled={!canSubmit}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 28,
    paddingTop: Spacing.five,
    paddingBottom: Spacing.five,
    gap: Spacing.four,
  },
  intro: {
    gap: Spacing.two,
  },
  heading: {
    fontFamily: Fonts.display,
    fontSize: 22,
    lineHeight: 27,
  },
  form: {
    gap: 12,
  },
  success: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
  },
  successEmoji: {
    fontSize: 48,
  },
  centerText: {
    textAlign: 'center',
  },
  successAction: {
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.four,
    marginTop: Spacing.two,
  },
});
