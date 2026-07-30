import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientAvatar } from '@/components/gradient-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Toast } from '@/components/ui/toast';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';
import { usePreference } from '@/lib/preferences';
import { useSession } from '@/lib/session';

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const router = useRouter();
  const { user, signOut } = useSession();
  const [toast, setToast] = useState<string | null>(null);

  const { data } = useAsync(() => api.dashboard());

  if (!user) return null;

  const inProgress = data?.coursesInProgress ?? [];
  const completed = data?.completedCourses ?? [];
  const roleLabel = user.role === 'TEACHER' ? 'Master' : 'Student';

  const comingSoon = (label: string) => {
    setToast(`${label} is coming soon`);
    setTimeout(() => setToast(null), 1900);
  };

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          onPress={() => router.back()}
          accessibilityLabel="Go back"
          style={[
            styles.backBtn,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <Ionicons name="chevron-back" size={16} color={theme.text} />
        </Pressable>
        <ThemedText style={styles.headerTitle}>Profile</ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Identity */}
        <View
          style={[
            styles.identity,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <GradientAvatar uri={user.imageUrl} size={58} />
          <View style={styles.identityText}>
            <ThemedText style={styles.name} numberOfLines={1}>
              {user.name ?? user.email}
            </ThemedText>
            <ThemedText style={[styles.identitySub, { color: theme.textSecondary }]}>
              {roleLabel}
            </ThemedText>
          </View>
        </View>

        {/* Derived stats. The design also showed a Certificates tile; that was
            dropped from scope along with the rest of the certificate UI. */}
        <View style={styles.stats}>
          <StatCard value={inProgress.length + completed.length} label="Courses" />
          <StatCard value={completed.length} label="Completed" />
        </View>

        {/* Settings */}
        <View
          style={[
            styles.settings,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <NotificationsRow />
          <SettingRow label="Downloads" onPress={() => comingSoon('Downloads')} divider />
          <SettingRow label="Payment methods" onPress={() => comingSoon('Payments')} divider />
          <SettingRow label="Help & support" onPress={() => comingSoon('Help')} />
        </View>

        <Pressable
          onPress={signOut}
          style={({ pressed }) => [
            styles.signOut,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            pressed && { borderColor: theme.tint },
          ]}>
          <ThemedText style={[styles.signOutText, { color: theme.tint }]}>Sign out</ThemedText>
        </Pressable>
      </ScrollView>

      <Toast message={toast} bottomOffset={insets.bottom + Spacing.five} />
    </ThemedView>
  );
}

function StatCard({ value, label }: { value: number; label: string }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
      ]}>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
      <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>{label}</ThemedText>
    </View>
  );
}

function SettingRow({
  label,
  onPress,
  divider,
}: {
  label: string;
  onPress: () => void;
  divider?: boolean;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        divider && { borderBottomWidth: 1, borderBottomColor: theme.border },
        pressed && { backgroundColor: theme.backgroundAlt },
      ]}>
      <ThemedText style={styles.rowLabel}>{label}</ThemedText>
      <Ionicons name="chevron-forward" size={15} color={theme.textMuted} />
    </Pressable>
  );
}

/** Local-only notifications switch, drawn as the handoff's pill toggle. */
function NotificationsRow() {
  const theme = useTheme();
  const { value, toggle } = usePreference('notifications');

  return (
    <Pressable
      onPress={toggle}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={[styles.row, { borderBottomWidth: 1, borderBottomColor: theme.border }]}>
      <ThemedText style={styles.rowLabel}>Notifications</ThemedText>
      <View
        style={[
          styles.track,
          { backgroundColor: value ? theme.success : theme.borderStrong },
        ]}>
        <Animated.View style={[styles.knob, { left: value ? 21 : 3 }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingBottom: 14,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.chip,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: Fonts.display,
    fontSize: 18,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: Spacing.six,
    gap: 18,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.three,
  },
  identityText: { flex: 1, minWidth: 0, gap: 2 },
  name: {
    fontFamily: Fonts.display,
    fontSize: 18,
  },
  identitySub: {
    fontFamily: Fonts.sans,
    fontSize: 12.5,
  },
  stats: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: Radius.tile,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontFamily: Fonts.sansBold,
    fontSize: 18,
  },
  statLabel: {
    fontFamily: Fonts.sans,
    fontSize: 11.5,
  },
  settings: {
    borderRadius: Radius.card,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: 15,
  },
  rowLabel: {
    flex: 1,
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
  },
  track: {
    width: 44,
    height: 26,
    borderRadius: Radius.chip,
  },
  knob: {
    position: 'absolute',
    top: 3,
    width: 20,
    height: 20,
    borderRadius: Radius.chip,
    // The knob stays white on both the sage (on) and stone (off) tracks.
    backgroundColor: '#ffffff',
  },
  signOut: {
    borderRadius: Radius.chip,
    borderWidth: 1,
    paddingVertical: 13,
    alignItems: 'center',
  },
  signOutText: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 14,
  },
});
