import Ionicons from '@expo/vector-icons/Ionicons';
import {
  isErrorWithCode,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useGoogleSignIn } from '@/hooks/use-google-sign-in';
import { useTheme } from '@/hooks/use-theme';
import { ApiError } from '@/lib/api';
import { useSession } from '@/lib/session';

/**
 * "Continue with Google" — native account picker. On success the auth gate
 * swaps to the app automatically. Disabled with a note until configured.
 */
export function GoogleAuthButton({ label = 'Continue with Google' }: { label?: string }) {
  const theme = useTheme();
  const { available, signIn } = useGoogleSignIn();
  const { signInWithGoogle } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onPress = async () => {
    setError(null);
    if (!available) {
      setError('Google sign-in isn’t configured yet.');
      return;
    }
    setBusy(true);
    try {
      const idToken = await signIn();
      if (!idToken) {
        setBusy(false); // cancelled or no token
        return;
      }
      // On success the session updates and the gate unmounts this screen.
      await signInWithGoogle(idToken);
    } catch (err) {
      setBusy(false);
      if (isErrorWithCode(err)) {
        if (err.code === statusCodes.SIGN_IN_CANCELLED) return;
        if (err.code === statusCodes.IN_PROGRESS) return;
        if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
          setError('Google Play Services not available');
          return;
        }
        // DEVELOPER_ERROR means Google rejected the client config itself —
        // almost always a SHA-1 that doesn't match the signing key, or a
        // webClientId from a different Cloud project than the Android client.
        // Surface the raw code in dev so it's diagnosable without a native log.
        setError(
          __DEV__
            ? `Google sign-in failed (${err.code})`
            : 'Google sign-in failed (check client config)'
        );
        return;
      }
      setError(err instanceof ApiError ? err.message : 'Google sign-in failed');
    }
  };

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={onPress}
        disabled={busy}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          pressed && styles.pressed,
          busy && styles.disabled,
        ]}>
        {busy ? (
          <ActivityIndicator color={theme.text} />
        ) : (
          <>
            <Ionicons name="logo-google" size={18} color={theme.text} />
            <ThemedText type="smallBold">{label}</ThemedText>
          </>
        )}
      </Pressable>
      {error && (
        <ThemedText type="small" themeColor="danger" style={styles.error}>
          {error}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.two },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    height: 52,
    borderRadius: 999,
    borderWidth: 1,
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.6 },
  error: { textAlign: 'center' },
});
