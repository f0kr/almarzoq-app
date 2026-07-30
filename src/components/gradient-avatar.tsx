import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { type StyleProp, type ViewStyle } from 'react-native';

import { Gradients } from '@/constants/theme';

type GradientAvatarProps = {
  /** Image URL; falls back to the brand gradient when absent. */
  uri?: string | null;
  size: number;
  /** Corner radius; defaults to a full circle. */
  radius?: number;
  colors?: readonly [string, string, ...string[]];
  style?: StyleProp<ViewStyle>;
};

/**
 * A circular (or rounded) avatar that shows `uri` when present and a brand
 * gradient placeholder otherwise — matching the design handoff's avatars.
 */
export function GradientAvatar({
  uri,
  size,
  radius,
  colors = Gradients.brand,
  style,
}: GradientAvatarProps) {
  const borderRadius = radius ?? size / 2;
  const base: ViewStyle = { width: size, height: size, borderRadius, overflow: 'hidden' };

  if (uri) {
    // expo-image expects ImageStyle; base/style are the shared box props.
    return (
      <Image
        source={{ uri }}
        style={[base, style] as never}
        contentFit="cover"
        transition={150}
      />
    );
  }

  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[base, style]}
    />
  );
}
