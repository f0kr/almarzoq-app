/**
 * TanStack Query setup: one client for the app, wired to React Native's
 * app-state (refetch stale data when the app comes back to the foreground)
 * and to the network state (pause while offline, resume when back).
 */
import { focusManager, onlineManager, QueryClient } from '@tanstack/react-query';
import * as Network from 'expo-network';
import { AppState, Platform } from 'react-native';

import { ApiError } from '@/lib/api';
import { PERSIST_MAX_AGE } from '@/lib/query-persist';

onlineManager.setEventListener((setOnline) => {
  const sub = Network.addNetworkStateListener((state) => {
    // Connected to Wi-Fi with no internet behind it still counts as offline.
    setOnline(state.isConnected !== false && state.isInternetReachable !== false);
  });
  return () => sub.remove();
});

focusManager.setEventListener((setFocused) => {
  const sub = AppState.addEventListener('change', (status) => {
    if (Platform.OS !== 'web') setFocused(status === 'active');
  });
  return () => sub.remove();
});

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Kept as long as the saved cache, or restored data would be dropped.
      gcTime: PERSIST_MAX_AGE,
      // Retrying a 4xx never helps (401 signs out, 403/404 are final).
      retry: (count, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false;
        return count < 2;
      },
    },
    mutations: { retry: false },
  },
});
