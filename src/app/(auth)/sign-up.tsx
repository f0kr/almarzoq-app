import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
import { api } from '@/lib/api';

export default function SignUpScreen() {
  const router = useRouter();
  const theme = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const canSubmit =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= 8 &&
    !submitting;

  async function onSubmit() {
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.signUp(name.trim(), email.trim(), password);
      setSubmittedEmail(res.email);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account');
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedEmail) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.success}>
          <ThemedText type="title" style={styles.successEmoji}>
            ✉️
          </ThemedText>
          <ThemedText type="subtitle" style={styles.centerText}>
            Verify your email
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.centerText}>
            We sent a verification link to {submittedEmail}. Confirm it, then sign in.
          </ThemedText>
          <View style={styles.successAction}>
            <Button title="Back to sign in" onPress={() => router.back()} />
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
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Wordmark tagline="The art academy, in your pocket." />
          </View>
          <View style={styles.intro}>
            <ThemedText type="title" style={styles.heading}>
              Create account
            </ThemedText>
            <ThemedText themeColor="textSecondary">
              Join Almrzoq Academy to enroll in courses.
            </ThemedText>
          </View>

          <View style={styles.form}>
            <TextField
              label="Name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoComplete="name"
              placeholder="Your name"
              editable={!submitting}
            />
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
              autoComplete="new-password"
              placeholder="At least 8 characters"
              editable={!submitting}
              onSubmitEditing={() => canSubmit && onSubmit()}
              returnKeyType="go"
            />

            {error && (
              <ThemedText type="small" style={styles.error}>
                {error}
              </ThemedText>
            )}

            <Button
              title="Create account"
              onPress={onSubmit}
              loading={submitting}
              disabled={!canSubmit}
            />

            <View style={styles.divider}>
              <View style={[styles.line, { backgroundColor: theme.border }]} />
              <ThemedText type="small" themeColor="textSecondary">
                or
              </ThemedText>
              <View style={[styles.line, { backgroundColor: theme.border }]} />
            </View>

            <GoogleAuthButton />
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
