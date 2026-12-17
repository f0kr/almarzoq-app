import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { Overlay, Palette, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';

/**
 * The round back button used on every pushed screen. `variant="frost"` is the
 * fixed cream pill for screens whose cover image runs under the status bar.
 */
export function BackButton({
  variant = 'surface',
  style,
}: {
  variant?: 'surface' | 'frost';
  style?: StyleProp<ViewStyle>;
}) {
  const router = useRouter();
  const theme = useTheme();
  const frost = variant === 'frost';

  return (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      accessibilityRole="button"
      accessibilityLabel={t.common.back}
      hitSlop={8}
      style={({ pressed }) => [
        styles.button,
        frost
          ? { backgroundColor: Overlay.frost }
          : { backgroundColor: theme.backgroundElement, borderColor: theme.border, borderWidth: 1 },
        pressed && styles.pressed,
        style,
      ]}>
      <DirectionalIcon name="chevron-back" size={17} color={frost ? Palette.ink : theme.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 34,
    height: 34,
    borderRadius: Radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
});
