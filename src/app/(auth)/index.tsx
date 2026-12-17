import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { LanguageSwitch } from '@/components/language-switch';
import { useBackToExit } from '@/hooks/use-back-to-exit';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';

/**
 * The academy's calligraphic mark. Two exports of the same artwork — ink
 * strokes for light, white strokes for dark — since a single asset can't
 * read on both cream and near-black.
 */
const MARK = {
  light: require('@/assets/images/almrzoq-mark.png'),
  dark: require('@/assets/images/almrzoq-mark-dark.png'),
};

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const theme = useTheme();
  useBackToExit();

  return (
    <ThemedView style={styles.container}>
      <View
        style={[
          styles.inner,
          { paddingTop: insets.top + Spacing.six, paddingBottom: insets.bottom + Spacing.five },
        ]}>
        <View style={styles.hero}>
          <Image
            source={scheme === 'dark' ? MARK.dark : MARK.light}
            style={styles.logo}
            contentFit="contain"
            accessibilityLabel={t.common.appName}
          />
          <View style={[styles.eyebrow, { backgroundColor: theme.backgroundSelected }]}>
            <ThemedText style={[styles.eyebrowText, { color: theme.tint }]}>
              {t.welcome.heroEyebrow}
            </ThemedText>
          </View>
          <ThemedText type="title" style={styles.title}>
            <ThemedText type="title" style={[styles.title, styles.accent, { color: theme.tint }]}>
              {t.welcome.heroTitleArt}
            </ThemedText>
            {t.welcome.heroTitleB}{' '}
            <ThemedText type="title" style={[styles.title, styles.accent, { color: theme.tint }]}>
              {t.welcome.heroTitleMasters}
            </ThemedText>
            {t.welcome.heroTitleD}
          </ThemedText>
        </View>

        <View style={styles.actions}>
          <Button onPress={() => router.push('/sign-in')} title={t.common.signIn} />
          <Button onPress={() => router.push('/sign-up')} title={t.welcome.createAccount} variant="secondary" />
          <LanguageSwitch />
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.four,
  },
  logo: {
    // The mark is portrait (889x1000); keep that ratio rather than boxing it.
    width: 98,
    height: 110,
    alignSelf: 'flex-start',
    marginBottom: Spacing.two,
  },
  eyebrow: {
    alignSelf: 'flex-start',
    borderRadius: Radius.chip,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  eyebrowText: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 12,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
  },
  // The web sets "Learn" and "like an artist" in italic clay.
  accent: { fontFamily: Fonts.displayItalic },
  actions: {
    gap: Spacing.three,
  },
});
