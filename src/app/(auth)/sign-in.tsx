import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GoogleAuthButton } from '@/components/google-auth-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Wordmark } from '@/components/wordmark';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ApiError, api } from '@/lib/api';
import { t } from '@/lib/i18n';
import { useSession } from '@/lib/session';

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { signIn } = useSession();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendState, setResendState] = useState<'idle' | 'sending' | 'sent'>('idle');

  const canSubmit = email.trim().length > 0 && password.length > 0 && !submitting;

  async function onSubmit() {
    setError(null);
    setNeedsVerification(false);
    setResendState('idle');
    setSubmitting(true);
    try {
      // On success the auth gate swaps to the app automatically.
      await signIn(email.trim(), password);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'EMAIL_NOT_VERIFIED') {
        setNeedsVerification(true);
      }
      setError(err instanceof Error ? err.message : t.auth.unableToSignIn);
      setSubmitting(false);
    }
  }

  async function onResend() {
    setResendState('sending');
    try {
      await api.resendVerification(email.trim());
      setResendState('sent');
    } catch {
      setResendState('idle');
    }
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
          <View style={styles.brand}>
            <Wordmark tagline={t.common.tagline} />
          </View>
          <ThemedText style={styles.heading}>{t.auth.welcomeBack}</ThemedText>

          <View style={styles.form}>
            <TextField
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder={t.auth.email}
              editable={!submitting}
            />
            <TextField
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              placeholder={t.auth.password}
              editable={!submitting}
              onSubmitEditing={() => canSubmit && onSubmit()}
              returnKeyType="go"
            />

            {error && (
              <ThemedText type="small" themeColor="danger">
                {error}
              </ThemedText>
            )}

            {needsVerification &&
              (resendState === 'sent' ? (
                <ThemedText type="small" themeColor="textSecondary">
                  {t.auth.confirmationSent}
                </ThemedText>
              ) : (
                <Pressable onPress={onResend} disabled={resendState === 'sending'}>
                  <ThemedText type="smallBold" style={{ color: theme.tint }}>
                    {resendState === 'sending'
                      ? t.auth.sending
                      : `${t.auth.noConfirmation} ${t.auth.resend}`}
                  </ThemedText>
                </Pressable>
              ))}

            <Pressable onPress={() => router.push('/forgot-password')} style={styles.forgot}>
              <ThemedText type="small" themeColor="textSecondary">
                {t.auth.forgotPassword}
              </ThemedText>
            </Pressable>

            <Button title={t.common.signIn} onPress={onSubmit} loading={submitting} disabled={!canSubmit} />

            <View style={styles.divider}>
              <View style={[styles.line, { backgroundColor: theme.border }]} />
              <ThemedText style={[styles.dividerLabel, { color: theme.textMuted }]}>{t.auth.or}</ThemedText>
              <View style={[styles.line, { backgroundColor: theme.border }]} />
            </View>

            <GoogleAuthButton />
          </View>

          <View style={styles.footer}>
            <ThemedText style={[styles.footerText, { color: theme.textSecondary }]}>
              {t.auth.noAccount}{' '}
            </ThemedText>
            <Pressable onPress={() => router.push('/sign-up')}>
              <ThemedText style={[styles.footerAction, { color: theme.tint }]}>
                {t.auth.createAccount}
              </ThemedText>
            </Pressable>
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
    paddingTop: Spacing.six,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
  brand: {
    marginBottom: Spacing.four,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: Spacing.two,
  },
  dividerLabel: {
    fontFamily: Fonts.sans,
    fontSize: 12,
  },
  line: {
    flex: 1,
    height: 1,
  },
  heading: {
    fontFamily: Fonts.display,
    fontSize: 22,
    lineHeight: 27,
  },
  form: {
    gap: 12,
  },
  forgot: {
    alignSelf: 'flex-start',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.four,
  },
  footerText: {
    fontFamily: Fonts.sans,
    fontSize: 13.5,
  },
  footerAction: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 13.5,
  },
});
