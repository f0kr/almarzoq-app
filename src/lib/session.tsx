/**
 * App-wide auth session. Restores the stored JWT on launch, verifies it
 * against /api/auth/me, and exposes sign in / sign out to the tree.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { api, type SessionUser } from '@/lib/api';
import { clearToken, setToken } from '@/lib/token-store';

type SessionState = {
  /** True until the stored token has been restored + verified. */
  isLoading: boolean;
  user: SessionUser | null;
  isSignedIn: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: (idToken: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);

  // Restore a persisted session on launch.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { user } = await api.me();
        if (active) setUser(user);
      } catch {
        // No/invalid token — stay signed out.
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { token, user } = await api.signIn(email, password);
    await setToken(token);
    setUser(user);
  }, []);

  const signInWithGoogle = useCallback(async (idToken: string) => {
    const { token, user } = await api.googleSignIn(idToken);
    await setToken(token);
    setUser(user);
  }, []);

  const signOut = useCallback(async () => {
    await clearToken();
    setUser(null);
  }, []);

  const value = useMemo<SessionState>(
    () => ({
      isLoading,
      user,
      isSignedIn: user !== null,
      signIn,
      signInWithGoogle,
      signOut,
    }),
    [isLoading, user, signIn, signInWithGoogle, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionState {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used within a SessionProvider');
  return ctx;
}
