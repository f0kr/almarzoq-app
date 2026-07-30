import {
  GoogleSignin,
  isSuccessResponse,
} from '@react-native-google-signin/google-signin';
import { useCallback } from 'react';

/**
 * Native Google sign-in via the Google Play Services account picker
 * (@react-native-google-signin). No browser redirect — avoids the AuthSession
 * `exp://` / custom-scheme redirect issues entirely.
 *
 * `webClientId` must belong to the SAME Google Cloud project as the Android
 * OAuth client (matched by package + SHA-1). The returned id_token's audience
 * is the webClientId, which the backend verifies.
 */
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

let configured = false;
function ensureConfigured() {
  if (configured || !webClientId) return;
  GoogleSignin.configure({ webClientId, iosClientId });
  configured = true;
}

export function useGoogleSignIn() {
  const available = Boolean(webClientId);

  /** Opens the account picker; resolves the id_token, or null if cancelled. */
  const signIn = useCallback(async (): Promise<string | null> => {
    ensureConfigured();
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (isSuccessResponse(response)) {
      return response.data.idToken ?? null;
    }
    return null; // cancelled
  }, []);

  return { available, signIn };
}
