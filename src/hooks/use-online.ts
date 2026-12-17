import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

/** Live connection state, from the same source TanStack Query uses. */
export function useOnline(): boolean {
  return useSyncExternalStore(
    (onChange) => onlineManager.subscribe(onChange),
    () => onlineManager.isOnline(),
  );
}
