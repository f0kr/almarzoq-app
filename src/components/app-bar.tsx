import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/brand-mark';
import { GradientAvatar } from '@/components/gradient-avatar';
import { Wordmark } from '@/components/wordmark';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';
import { useSession } from '@/lib/session';

/** The tab screens' top bar: logo and wordmark at the start, profile avatar at the end. */
export function AppBar() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useSession();

  return (
    <View style={[styles.bar, { paddingTop: insets.top + Spacing.two }]}>
      <View style={styles.brand}>
        <BrandMark height={32} decorative />
        <Wordmark size={17} />
      </View>
      <Pressable onPress={() => router.push('/account')} hitSlop={8} accessibilityRole="button" accessibilityLabel={t.common.profile}>
        <GradientAvatar
          uri={user?.imageUrl}
          size={38}
          style={[styles.avatar, { borderColor: theme.backgroundElement }]}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 11,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, flexShrink: 1 },
  avatar: { borderWidth: 2 },
});
