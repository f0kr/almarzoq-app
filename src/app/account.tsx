import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useRouter, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientAvatar } from '@/components/gradient-avatar';
import { LanguageSwitch } from '@/components/language-switch';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BackButton } from '@/components/ui/back-button';
import { DirectionalIcon } from '@/components/ui/directional-icon';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { formatNumber } from '@/lib/format';
import { t } from '@/lib/i18n';
import { openJournal, openPrivacy } from '@/lib/open-journal';
import { useDashboard } from '@/lib/queries';
import { useSession } from '@/lib/session';

/**
 * Profile, opened from the avatar on the tab screens. Per the July scope
 * decision it carries identity, stats and sign out, plus what the web's
 * profile offers (edit details, password) and the language switch. The
 * design's Notifications / Downloads / Payment methods / Help placeholders
 * were dropped on purpose.
 */
export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const { user, signOut } = useSession();
  const dashboard = useDashboard();

  const inProgress = dashboard.data?.coursesInProgress ?? [];
  const completed = dashboard.data?.completedCourses ?? [];
  const roleLabel = user?.role === 'TEACHER' ? t.profile.roleMaster : t.profile.roleStudent;

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.two }]}>
        <BackButton />
        <ThemedText style={styles.headerTitle} accessibilityRole="header">
          {t.profile.title}
        </ThemedText>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        {/* Identity */}
        <View
          style={[
            styles.card,
            styles.identity,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <GradientAvatar uri={user?.imageUrl} size={58} />
          <View style={styles.identityText}>
            <ThemedText style={styles.name} numberOfLines={1}>
              {user?.name ?? user?.email ?? ''}
            </ThemedText>
            {user?.name && user.email ? (
              <ThemedText
                style={[styles.identitySub, { color: theme.textSecondary }]}
                numberOfLines={1}>
                {user.email}
              </ThemedText>
            ) : null}
            <ThemedText style={[styles.identitySub, { color: theme.textSecondary }]}>
              {roleLabel}
            </ThemedText>
          </View>
        </View>

        {/* Stats derived from the dashboard */}
        <View style={styles.stats}>
          <StatCard
            value={dashboard.data ? formatNumber(inProgress.length + completed.length) : '–'}
            label={t.profile.statCourses}
          />
          <StatCard
            value={dashboard.data ? formatNumber(completed.length) : '–'}
            label={t.profile.statCompleted}
          />
        </View>

        {/* Language */}
        <View style={styles.group}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.groupLabel}>
            {t.profile.language}
          </ThemedText>
          <LanguageSwitch />
          <ThemedText type="small" themeColor="textMuted" style={styles.groupLabel}>
            {t.profile.languageNote}
          </ThemedText>
        </View>

        {/* Account */}
        <View
          style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <LinkRow icon="person-outline" label={t.profile.editProfile} href="/edit-profile" divider />
          <LinkRow
            icon="lock-closed-outline"
            label={t.profile.changePassword}
            href="/change-password"
            divider
          />
          <LinkRow
            icon="information-circle-outline"
            label={t.profile.aboutUs}
            href="/about"
            divider
          />
          <Pressable
            onPress={() => openJournal(scheme)}
            accessibilityRole="link"
            accessibilityHint={t.journal.opensInBrowser}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.backgroundAlt }]}>
            <Ionicons name="newspaper-outline" size={18} color={theme.textSecondary} />
            <ThemedText style={styles.rowLabel}>{t.journal.title}</ThemedText>
            <Ionicons name="open-outline" size={15} color={theme.textMuted} />
          </Pressable>
          <Pressable
            onPress={() => openPrivacy(scheme)}
            accessibilityRole="link"
            style={({ pressed }) => [
              styles.row,
              { borderTopWidth: 1, borderTopColor: theme.border },
              pressed && { backgroundColor: theme.backgroundAlt },
            ]}>
            <Ionicons name="shield-checkmark-outline" size={18} color={theme.textSecondary} />
            <ThemedText style={styles.rowLabel}>{t.legal.privacyPolicy}</ThemedText>
            <Ionicons name="open-outline" size={15} color={theme.textMuted} />
          </Pressable>
        </View>

        <Pressable
          onPress={signOut}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.signOut,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
            pressed && { borderColor: theme.tint },
          ]}>
          <ThemedText style={[styles.signOutText, { color: theme.tint }]}>
            {t.common.signOut}
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => router.push('/delete-account')}
          accessibilityRole="button"
          hitSlop={8}
          style={({ pressed }) => [styles.deleteAccount, pressed && { opacity: 0.6 }]}>
          <ThemedText type="small" style={{ color: theme.danger }}>
            {t.account.deleteTitle}
          </ThemedText>
        </Pressable>
      </ScrollView>
    </ThemedView>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  const theme = useTheme();
  return (
    <View
      style={[styles.statCard, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
      <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>{label}</ThemedText>
    </View>
  );
}

function LinkRow({
  icon,
  label,
  href,
  divider,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  href: Href;
  divider?: boolean;
}) {
  const theme = useTheme();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.row,
        divider && { borderBottomWidth: 1, borderBottomColor: theme.border },
        pressed && { backgroundColor: theme.backgroundAlt },
      ]}>
      <Ionicons name={icon} size={18} color={theme.textSecondary} />
      <ThemedText style={styles.rowLabel}>{label}</ThemedText>
      <DirectionalIcon name="chevron-forward" size={15} color={theme.textMuted} />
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
  headerTitle: { fontFamily: Fonts.display, fontSize: 18, lineHeight: 26 },
  content: { paddingHorizontal: 20, gap: 18 },
  card: { borderRadius: Radius.card, borderWidth: 1, overflow: 'hidden' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 15, padding: Spacing.three },
  identityText: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontFamily: Fonts.display, fontSize: 18, lineHeight: 26 },
  identitySub: { fontFamily: Fonts.sans, fontSize: 12.5 },
  stats: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    borderRadius: Radius.tile,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    gap: 2,
  },
  statValue: { fontFamily: Fonts.sansBold, fontSize: 18 },
  statLabel: { fontFamily: Fonts.sans, fontSize: 11.5 },
  group: { gap: Spacing.two },
  groupLabel: { paddingHorizontal: Spacing.one },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: 15,
  },
  rowLabel: { flex: 1, fontFamily: Fonts.sansMedium, fontSize: 14 },
  signOut: {
    borderRadius: Radius.chip,
    borderWidth: 1,
    paddingVertical: 13,
    alignItems: 'center',
  },
  deleteAccount: { alignSelf: 'center', paddingVertical: Spacing.two },
  signOutText: { fontFamily: Fonts.sansSemibold, fontSize: 14 },
});
