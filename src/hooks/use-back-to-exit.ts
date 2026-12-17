import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { BackHandler, Platform, ToastAndroid } from 'react-native';

import { t } from '@/lib/i18n';

const WINDOW_MS = 2000;

/**
 * Android: on the screen that would close the app, the first back press
 * shows "Tap back again to exit" and only a second press within 2s exits.
 * Active only while the screen is focused, so it never blocks going back
 * from screens pushed on top of it.
 */
export function useBackToExit() {
  const lastPress = useRef(0);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== 'android') return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        const now = Date.now();
        if (now - lastPress.current < WINDOW_MS) return false; // let it exit
        lastPress.current = now;
        ToastAndroid.show(t.common.pressBackAgain, ToastAndroid.SHORT);
        return true;
      });
      return () => sub.remove();
    }, []),
  );
}
