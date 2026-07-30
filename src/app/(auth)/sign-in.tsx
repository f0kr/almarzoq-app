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
import { Spacing } from '@/constants/theme';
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
          <View style={styles.intro}>
            <ThemedText type="title" style={styles.heading}>
              Welcome back
            </ThemedText>
            <ThemedText themeColor="textSecondary">
              Sign in to continue learning with Almrzoq Academy.
            </ThemedText>
          </View>

          <View style={styles.form}>
            <TextField
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder="you@example.com"
              editable={!submitting}
            />
            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              placeholder="Your password"
              editable={!submitting}
              onSubmitEditing={() => canSubmit && onSubmit()}
              returnKeyType="go"
            />

            {error && (
              <ThemedText type="small" style={styles.error}>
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
              <ThemedText type="small" themeColor="textSecondary">
                or
              </ThemedText>
              <View style={[styles.line, { backgroundColor: theme.border }]} />
            </View>

            <GoogleAuthButton />
          </View>

          <View style={styles.footer}>
            <ThemedText type="small" themeColor="textSecondary">
              Don&apos;t have an account?{' '}
            </ThemedText>
            <Link href="/sign-up" asChild>
              <Pressable>
                <ThemedText type="smallBold" style={{ color: theme.tint }}>
                  Sign up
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
    padding: Spacing.four,
    gap: Spacing.four,
    paddingTop: Spacing.five,
  },
  brand: {
    marginBottom: Spacing.two,
  },
  intro: {
    gap: Spacing.two,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginVertical: Spacing.one,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
  },
  heading: {
    fontSize: 36,
    lineHeight: 40,
  },
  form: {
    gap: Spacing.three,
  },
  error: {
    color: '#c0392b',
  },
  forgot: {
    alignSelf: 'flex-start',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
