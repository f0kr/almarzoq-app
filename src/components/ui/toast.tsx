import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Palette, Spacing } from '@/constants/theme';

/**
 * A transient pill toast. Render it with a `message` (null = hidden); it fades
 * in when a message appears. The caller controls how long it stays.
 */
export function Toast({ message, bottomOffset = 96 }: { message: string | null; bottomOffset?: number }) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: message ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [message, opacity]);

  if (!message) return null;

  return (
    <Animated.View style={[styles.toast, { bottom: bottomOffset, opacity }]} pointerEvents="none">
      <ThemedText type="small" style={styles.text}>
        {message}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: '86%',
    backgroundColor: Palette.ink,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: 999,
  },
  text: {
    color: Palette.cream,
    fontWeight: '500',
  },
});
