/**
 * Persists the session JWT issued by the backend's /api/auth/sign-in.
 * Stored in the device keychain/keystore via expo-secure-store.
 */
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'almarzoq.session';

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
