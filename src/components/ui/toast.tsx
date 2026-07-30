import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * A transient pill toast. Render it with a `message` (null = hidden); it rises
 * and fades in when a message appears, per the handoff's `toastup` keyframe.
 * The caller controls how long it stays.
 *
 * The pill inverts against the page — ink-on-cream in light, cream-on-ink in
 * dark — so it always reads as an overlay rather than another card.
 */
export function Toast({ message, bottomOffset = 96 }: { message: string | null; bottomOffset?: number }) {
  const theme = useTheme();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: message ? 1 : 0,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [message, progress]);

  if (!message) return null;

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          bottom: bottomOffset,
          backgroundColor: theme.toastBackground,
          opacity: progress,
          transform: [
            { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) },
          ],
        },
      ]}
      pointerEvents="none">
      <ThemedText style={[styles.text, { color: theme.toastText }]}>{message}</ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    maxWidth: '86%',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: Radius.chip,
  },
  text: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12.5,
  },
});
