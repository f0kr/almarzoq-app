/**
 * App-wide auth session.
 *
 * Launch: no stored token → signed out straight away. A stored token → signed
 * in immediately with the cached user, then verified against /api/auth/me in
 * the background. Only a 401 signs the user out; a network failure keeps them
 * signed in (offline launch) and the check is retried when the app returns
 * to the foreground.
 *
 * Any authenticated request that comes back 401 also signs out (see
 * setUnauthorizedHandler in lib/api.ts), so an expired token never leaves the
 * app stuck on error screens.
 */
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

import { ApiError, api, setUnauthorizedHandler, type SessionUser } from '@/lib/api';
import { clearPersistedCache } from '@/lib/query-persist';
import {
  clearToken,
  getCachedUser,
  getToken,
  setCachedUser,
  setToken,
} from '@/lib/token-store';

type SessionState = {
  /** True until the stored token has been looked up. */
  isLoading: boolean;
  /** Can be null briefly after an offline launch with no cached user. */
  user: SessionUser | null;
  isSignedIn: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (idToken: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** Merge fresh profile fields (e.g. after editing the profile). */
  updateUser: (patch: Partial<SessionUser>) => void;
};

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(true);
  const [hasToken, setHasToken] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const signingOut = useRef(false);

  const applyUser = useCallback((next: SessionUser) => {
    setUser(next);
    setCachedUser(next);
  }, []);

  const signOut = useCallback(async () => {
    if (signingOut.current) return;
    signingOut.current = true;
    try {
      await clearToken();
      // Forget the Google account choice too, so the next Google sign-in
      // shows the account picker instead of silently reusing it.
      await Promise.resolve()
        .then(() => GoogleSignin.signOut())
        .catch(() => {});
      queryClient.clear();
      await clearPersistedCache();
      setUser(null);
      setHasToken(false);
    } finally {
      signingOut.current = false;
    }
  }, [queryClient]);

  /** Verify the token with the server. Only a 401 signs out. */
  const verify = useCallback(async () => {
    try {
      const { user: fresh } = await api.me();
      if (fresh) applyUser(fresh);
      else await signOut();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) await signOut();
      // Network or server error: stay signed in; we'll try again later.
    }
  }, [applyUser, signOut]);

  // Restore a persisted session on launch.
  useEffect(() => {
    let active = true;
    (async () => {
      const [token, cached] = await Promise.all([getToken(), getCachedUser()]);
      if (!active) return;
      if (token) {
        setHasToken(true);
        setUser(cached);
        setIsLoading(false);
        verify();
      } else {
        setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [verify]);

  // Re-verify when the app comes back to the foreground (picks up a revoked
  // token, a role change, or a check that failed while offline).
  useEffect(() => {
    if (!hasToken) return;
    const sub = AppState.addEventListener('change', (status) => {
      if (status === 'active') verify();
    });
    return () => sub.remove();
  }, [hasToken, verify]);

  // Any authenticated 401 anywhere in the app signs out.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      signOut();
    });
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const finishSignIn = useCallback(
    async ({ token, user: next }: { token: string; user: SessionUser }) => {
      await setToken(token);
      queryClient.clear();
      await clearPersistedCache();
      applyUser(next);
      setHasToken(true);
    },
    [applyUser, queryClient],
  );

  const signIn = useCallback(
    async (email: string, password: string) => finishSignIn(await api.signIn(email, password)),
    [finishSignIn],
  );

  const signInWithGoogle = useCallback(
    async (idToken: string) => finishSignIn(await api.googleSignIn(idToken)),
    [finishSignIn],
  );

  const updateUser = useCallback(
    (patch: Partial<SessionUser>) => {
      setUser((current) => {
        if (!current) return current;
        const next = { ...current, ...patch };
        setCachedUser(next);
        return next;
      });
    },
    [],
  );

  const value = useMemo<SessionState>(
    () => ({
      isLoading,
      user,
      isSignedIn: hasToken,
      signIn,
      signInWithGoogle,
      signOut,
      updateUser,
    }),
    [isLoading, user, hasToken, signIn, signInWithGoogle, signOut, updateUser],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within a SessionProvider');
  return ctx;
}
