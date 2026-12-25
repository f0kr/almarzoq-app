import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/brand-mark';
import { LanguageSwitch } from '@/components/language-switch';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Fonts, Spacing } from '@/constants/theme';
import { useBackToExit } from '@/hooks/use-back-to-exit';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';

/** Michelangelo's red-chalk study, the same sheet as the web home page. */
const ART = require('@/assets/images/welcome-art.jpg');

/**
 * The first screen: the drawing fades into the page, and the mark, the
 * headline and the two ways in sit centred beneath it.
 */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const theme = useTheme();
  useBackToExit();

  const artHeight = Math.round(height * 0.46);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.art, { height: artHeight }]} pointerEvents="none">
        <Image
          source={ART}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          contentPosition="top"
          accessible={false}
        />
        <LinearGradient
          colors={[theme.backgroundClear, theme.background]}
          locations={[0.35, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Scrolls only when large text or a short screen needs it. */}
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.three, paddingBottom: insets.bottom + Spacing.four },
        ]}>
        <View style={[styles.hero, { paddingTop: artHeight * 0.55 }]}>
          <BrandMark height={104} />
          <ThemedText type="title" accessibilityRole="header" style={styles.title}>
            <ThemedText type="title" style={[styles.title, styles.accent, { color: theme.tint }]}>
              {t.welcome.heroTitleArt}
            </ThemedText>
            {t.welcome.heroTitleB}{' '}
            <ThemedText type="title" style={[styles.title, styles.accent, { color: theme.tint }]}>
              {t.welcome.heroTitleMasters}
            </ThemedText>
            {t.welcome.heroTitleD}
          </ThemedText>
          <View style={[styles.rule, { backgroundColor: theme.tint }]} />
          <ThemedText themeColor="textSecondary" style={styles.tagline}>
            {t.common.tagline}
          </ThemedText>
        </View>

        <View style={styles.actions}>
          <Button onPress={() => router.push('/sign-in')} title={t.common.signIn} />
          <Button onPress={() => router.push('/sign-up')} title={t.welcome.createAccount} variant="secondary" />
          <View style={styles.language}>
            <LanguageSwitch />
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  art: { position: 'absolute', top: 0, start: 0, end: 0 },
  content: { flexGrow: 1, paddingHorizontal: Spacing.four },
  language: { width: 200, alignSelf: 'center', marginTop: Spacing.one },
  hero: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    paddingBottom: Spacing.four,
  },
  title: { fontSize: 29, lineHeight: 40, textAlign: 'center' },
  // The web sets "Learn" and "like an artist" in italic clay.
  accent: { fontFamily: Fonts.displayItalic },
  rule: { width: 36, height: 1, opacity: 0.6 },
  tagline: { textAlign: 'center' },
  actions: { width: '100%', maxWidth: 420, alignSelf: 'center', gap: 12 },
});
