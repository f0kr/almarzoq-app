import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientAvatar } from '@/components/gradient-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Wordmark } from '@/components/wordmark';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { api, type Master } from '@/lib/api';
import { useSession } from '@/lib/session';

export default function MastersScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useSession();
  const [query, setQuery] = useState('');
  const { data, loading, error, refetch } = useAsync(() => api.masters());

  const masters = useMemo(() => {
    const all = data?.masters ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter((m) =>
      [m.name, m.title, m.bio].some((field) => field?.toLowerCase().includes(q)),
    );
  }, [data, query]);

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.appBar, { paddingTop: insets.top + Spacing.two }]}>
        <Wordmark size={21} />
        <Link href="/account" asChild>
          <Pressable hitSlop={8} accessibilityLabel="Profile">
            <GradientAvatar
              uri={user?.imageUrl}
              size={38}
              style={[styles.avatarRing, { borderColor: theme.backgroundElement }]}
            />
          </Pressable>
        </Link>
      </View>

      {loading && !data ? (
        <LoadingState />
      ) : error && !data ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <FlatList
          data={masters}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <ThemedText type="title">
                Meet the{' '}
                <ThemedText style={[styles.headingAccent, { color: theme.tint }]}>
                  masters
                </ThemedText>
              </ThemedText>
              <ThemedText style={[styles.lede, { color: theme.textSecondary }]}>
                Practicing artists who teach what they do.
              </ThemedText>

              {/* Not in the handoff, but kept — the mockup never covered search here. */}
              <View
                style={[
                  styles.field,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                ]}>
                <Ionicons name="search" size={15} color={theme.textSecondary} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search masters…"
                  placeholderTextColor={theme.textMuted}
                  style={[styles.input, { color: theme.text }]}
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="search"
                />
                {query.length > 0 && (
                  <Pressable onPress={() => setQuery('')} hitSlop={8}>
                    <Ionicons name="close-circle" size={16} color={theme.textMuted} />
                  </Pressable>
                )}
              </View>
            </View>
          }
          renderItem={({ item }) => <MasterCard master={item} />}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          ListEmptyComponent={
            <EmptyState
              title={query ? 'No masters match your search' : 'No masters yet'}
              subtitle={query ? 'try a different name' : 'check back soon'}
            />
          }
        />
      )}
    </ThemedView>
  );
}

function MasterCard({ master }: { master: Master }) {
  const theme = useTheme();

  return (
    <Link href={`/master/${master.id}`} asChild>
      <Pressable
        style={({ pressed }) => [
          styles.card,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          pressed && { borderColor: theme.borderStrong },
        ]}>
        <View style={styles.cardTop}>
          <GradientAvatar uri={master.profileUrl} size={56} radius={16} />
          <View style={styles.cardHeadings}>
            <ThemedText type="sectionTitle" numberOfLines={1}>
              {master.name}
            </ThemedText>
            <ThemedText
              style={[styles.spec, { color: theme.textSecondary }]}
              numberOfLines={1}>
              {master.title ?? 'Title coming soon'}
            </ThemedText>
          </View>
          <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
        </View>

        <View style={styles.pills}>
          <StatPill
            background={theme.backgroundSelected}
            color={theme.tint}
            label={`${master.courseCount} ${master.courseCount === 1 ? 'course' : 'courses'}`}
          />
          <StatPill
            background={theme.successSurface}
            color={theme.success}
            label={`${master.studentCount} ${master.studentCount === 1 ? 'student' : 'students'}`}
          />
        </View>
      </Pressable>
    </Link>
  );
}

function StatPill({
  background,
  color,
  label,
}: {
  background: string;
  color: string;
  label: string;
}) {
  return (
    <View style={[styles.statPill, { backgroundColor: background }]}>
      <ThemedText style={[styles.statPillText, { color }]}>{label}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 11,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  avatarRing: { borderWidth: 2 },
  listHeader: {
    gap: Spacing.one,
    paddingBottom: Spacing.three,
  },
  headingAccent: {
    fontFamily: Fonts.displayItalic,
    fontSize: 25,
  },
  lede: {
    fontFamily: Fonts.sans,
    fontSize: 13,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: Radius.chip,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: 11,
    marginTop: Spacing.two,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: Fonts.sans,
    fontSize: 13.5,
    paddingVertical: 0,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: Spacing.one,
    paddingBottom: Spacing.six,
    flexGrow: 1,
  },
  card: {
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.three,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cardHeadings: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  spec: {
    fontFamily: Fonts.sans,
    fontSize: 12.5,
  },
  pills: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: 12,
  },
  statPill: {
    borderRadius: Radius.chip,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  statPillText: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 11,
  },
});
