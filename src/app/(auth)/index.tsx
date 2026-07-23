import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <ThemedView style={styles.container}>
      <View
        style={[
          styles.inner,
          { paddingTop: insets.top + Spacing.six, paddingBottom: insets.bottom + Spacing.five },
        ]}>
        <View style={styles.hero}>
          <Image
            source={require('@/assets/images/icon.png')}
            style={styles.logo}
            contentFit="contain"
          />
          <ThemedText type="small" themeColor="textSecondary" style={styles.eyebrow}>
            ALMARZOQ ACADEMY
          </ThemedText>
          <ThemedText type="title" style={styles.title}>
            Learn from the masters
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.subtitle}>
            Sign in to explore courses and track your progress.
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
    gap: Spacing.two,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 18,
    marginBottom: Spacing.three,
  },
  eyebrow: {
    letterSpacing: 2,
    fontSize: 11,
  },
  title: {
    fontSize: 44,
    lineHeight: 48,
  },
  subtitle: {
    marginTop: Spacing.one,
    fontSize: 17,
    lineHeight: 24,
  },
  actions: {
    gap: Spacing.three,
  },
});
