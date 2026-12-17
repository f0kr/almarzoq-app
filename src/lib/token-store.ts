/**
 * Persists the session JWT issued by the backend's /api/auth/sign-in, plus
 * the last known user so the app can open signed-in while offline.
 * Stored in the device keychain/keystore via expo-secure-store.
 */
import * as SecureStore from 'expo-secure-store';

import type { SessionUser } from '@/lib/api';

const TOKEN_KEY = 'almarzoq.session';
const USER_KEY = 'almarzoq.user';

export async function getToken(): Promise<string | null> {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(TOKEN_KEY),
    SecureStore.deleteItemAsync(USER_KEY),
  ]);
}

export async function getCachedUser(): Promise<SessionUser | null> {
  try {
    const raw = await SecureStore.getItemAsync(USER_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export async function setCachedUser(user: SessionUser): Promise<void> {
  await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user)).catch(() => {});
}
