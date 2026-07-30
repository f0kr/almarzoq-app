import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Wordmark } from '@/components/wordmark';
import { Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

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
            accessibilityLabel="Almrzoq Academy"
          />
          <Wordmark tagline="The art academy, in your pocket." />
          <ThemedText type="title" style={styles.title}>
            Learn from the masters
          </ThemedText>
        </View>

        <View style={styles.actions}>
          <Link href="/sign-in" asChild>
            <Button title="Sign in" />
          </Link>
          <Link href="/sign-up" asChild>
            <Button title="Create account" variant="secondary" />
          </Link>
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
  title: {
    fontSize: 30,
    lineHeight: 36,
  },
  actions: {
    gap: Spacing.three,
  },
});
