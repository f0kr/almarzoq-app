import { Link } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { GoogleAuthButton } from '@/components/google-auth-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Wordmark } from '@/components/wordmark';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Fonts, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { ApiError, api } from '@/lib/api';
import { useSession } from '@/lib/session';

export default function SignInScreen() {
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
      setError(err instanceof Error ? err.message : 'Unable to sign in');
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
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Wordmark tagline="The art academy, in your pocket." />
          </View>
          <ThemedText style={styles.heading}>Welcome back</ThemedText>

          <View style={styles.form}>
            <TextField
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder="Email"
              editable={!submitting}
            />
            <TextField
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              placeholder="Password"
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
                  Verification email sent. Check your inbox.
                </ThemedText>
              ) : (
                <Pressable onPress={onResend} disabled={resendState === 'sending'}>
                  <ThemedText type="smallBold" style={{ color: theme.tint }}>
                    {resendState === 'sending' ? 'Sending…' : 'Resend verification email'}
                  </ThemedText>
                </Pressable>
              ))}

            <Link href="/forgot-password" asChild>
              <Pressable style={styles.forgot}>
                <ThemedText type="small" themeColor="textSecondary">
                  Forgot password?
                </ThemedText>
              </Pressable>
            </Link>

            <Button title="Sign in" onPress={onSubmit} loading={submitting} disabled={!canSubmit} />

            <View style={styles.divider}>
              <View style={[styles.line, { backgroundColor: theme.border }]} />
              <ThemedText style={[styles.dividerLabel, { color: theme.textMuted }]}>or</ThemedText>
              <View style={[styles.line, { backgroundColor: theme.border }]} />
            </View>

            <GoogleAuthButton />
          </View>

          <View style={styles.footer}>
            <ThemedText style={[styles.footerText, { color: theme.textSecondary }]}>
              New to Almrzoq?{' '}
            </ThemedText>
            <Link href="/sign-up" asChild>
              <Pressable>
                <ThemedText style={[styles.footerAction, { color: theme.tint }]}>
                  Create account
                </ThemedText>
              </Pressable>
            </Link>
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
