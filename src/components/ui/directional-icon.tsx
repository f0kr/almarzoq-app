import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { I18nManager } from 'react-native';

/**
 * An Ionicon that points "forward/back" (chevrons, arrows). Icon fonts don't
 * mirror themselves, so in right-to-left layouts it is flipped horizontally:
 * "back" then points right, which is where back is in Arabic.
 */
export function DirectionalIcon({ style, ...props }: ComponentProps<typeof Ionicons>) {
  return (
    <Ionicons
      {...props}
      style={[style, I18nManager.isRTL && { transform: [{ scaleX: -1 }] }]}
    />
  );
}
