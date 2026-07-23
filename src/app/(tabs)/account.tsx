import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/states';
import { Palette, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useSession } from '@/lib/session';

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { user, isSignedIn, isLoading, signOut } = useSession();

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <LoadingState />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + Spacing.five }]}>
      <ThemedText type="title" style={styles.heading}>
        Account
      </ThemedText>

      {isSignedIn && user ? (
        <View style={styles.profile}>
          <View style={styles.identity}>
            {user.imageUrl ? (
              <Image source={{ uri: user.imageUrl }} style={styles.avatar} contentFit="cover" />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <ThemedText type="subtitle" style={styles.avatarInitial}>
                  {(user.name ?? user.email).charAt(0).toUpperCase()}
                </ThemedText>
              </View>
            )}
            <View style={styles.identityText}>
              {user.name && <ThemedText type="subtitle">{user.name}</ThemedText>}
              <ThemedText themeColor="textSecondary">{user.email}</ThemedText>
            </View>
          </View>

          <View style={[styles.roleBadge, { backgroundColor: theme.backgroundSelected }]}>
            <ThemedText type="smallBold" style={{ color: theme.tint }}>
              {user.role === 'TEACHER' ? 'Master' : 'Student'}
            </ThemedText>
          </View>

          <View style={styles.action}>
            <Button title="Sign out" variant="secondary" onPress={signOut} />
          </View>
        </View>
      ) : (
        <View style={styles.profile}>
          <ThemedText themeColor="textSecondary">
            Sign in to enroll in courses and track your progress.
          </ThemedText>
          <View style={styles.action}>
            <Link href="/sign-in" asChild>
              <Button title="Sign in" />
            </Link>
          </View>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.five,
  },
  heading: {
    fontSize: 40,
    lineHeight: 44,
  },
  profile: {
    gap: Spacing.four,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarFallback: {
    backgroundColor: Palette.clay,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: Palette.cream,
  },
  identityText: {
    flex: 1,
    gap: 2,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: 999,
  },
  action: {
    marginTop: Spacing.two,
  },
});
