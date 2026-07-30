import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientAvatar } from '@/components/gradient-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const router = useRouter();
  const { user, signOut } = useSession();

  const { data } = useAsync(() => api.dashboard());

  if (!user) return null;

  const inProgress = data?.coursesInProgress ?? [];
  const completed = data?.completedCourses ?? [];
  const roleLabel = user.role === 'TEACHER' ? 'Master' : 'Student';

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <Ionicons name="chevron-back" size={18} color={theme.text} />
        </Pressable>
        <ThemedText type="subtitle" style={styles.headerTitle}>
          Profile
        </ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Identity card */}
        <View style={[styles.card, styles.identity, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <GradientAvatar uri={user.imageUrl} size={58} />
          <View style={styles.identityText}>
            <ThemedText type="subtitle" style={styles.name} numberOfLines={1}>
              {user.name ?? user.email}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {roleLabel}
            </ThemedText>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.stats}>
          <StatCard value={inProgress.length + completed.length} label="Courses" />
          <StatCard value={completed.length} label="Completed" />
        </View>

        <Pressable
          onPress={signOut}
          style={({ pressed }) => [
            styles.signOut,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            pressed && styles.pressed,
          ]}>
          <ThemedText type="smallBold" style={{ color: theme.tint }}>
            Sign out
          </ThemedText>
        </Pressable>
      </ScrollView>
    </ThemedView>
  );
}

function StatCard({ value, label }: { value: number; label: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.statCard, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <ThemedText type="subtitle" style={styles.statValue}>
        {value}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18 },
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
  },
  identityText: { flex: 1, gap: 2 },
  name: { fontSize: 18 },
  stats: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    alignItems: 'center',
    gap: 2,
  },
  statValue: { fontSize: 18, lineHeight: 22 },
  signOut: {
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  pressed: { opacity: 0.85 },
});
