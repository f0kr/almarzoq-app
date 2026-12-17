import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { AppBar } from '@/components/app-bar';
import { GradientAvatar } from '@/components/gradient-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { DirectionalIcon } from '@/components/ui/directional-icon';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Master } from '@/lib/api';
import { t } from '@/lib/i18n';
import { useMasters } from '@/lib/queries';

export default function MastersScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const mastersQuery = useMasters();
  const { data, refetch } = mastersQuery;

  const masters = useMemo(() => {
    const all = data ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter((m) =>
      [m.name, m.title, m.bio].some((field) => field?.toLowerCase().includes(q)),
    );
  }, [data, query]);

  return (
    <ThemedView style={styles.container}>
      <AppBar />

      {mastersQuery.isPending ? (
        <LoadingState />
      ) : mastersQuery.isError && !data ? (
        <ErrorState error={mastersQuery.error} message={mastersQuery.error.message} onRetry={() => refetch()} />
      ) : (
        <FlatList
          data={masters}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          refreshControl={
            <RefreshControl
              refreshing={mastersQuery.isRefetching}
              onRefresh={() => refetch()}
              tintColor={theme.tint}
            />
          }
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <ThemedText type="title">
                {t.masters.headingA}
                <ThemedText type="title" style={[styles.headingAccent, { color: theme.tint }]}>
                  {t.masters.headingAccent}
                </ThemedText>
              </ThemedText>
              <ThemedText style={[styles.lede, { color: theme.textSecondary }]}>
                {t.masters.lede}
              </ThemedText>

              {/* Not in the handoff, but kept — the mockup never covered search here. */}
              <View
                style={[
                  styles.field,
                  { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                ]}>
                <Ionicons name="search" size={15} color={theme.textSecondary} />
                <ThemedTextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder={t.masters.searchPlaceholder}
                  accessibilityLabel={t.masters.searchPlaceholder}
                  style={styles.input}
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
              title={query ? t.masters.noMatchTitle : t.masters.noneTitle}
              subtitle={query ? t.masters.noMatchBody : t.masters.noneBody}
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
    <Pressable onPress={() => router.push(`/master/${master.id}`)}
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
            {master.title ?? t.masters.titleSoon}
          </ThemedText>
        </View>
        <DirectionalIcon name="chevron-forward" size={16} color={theme.textMuted} />
      </View>

      <View style={styles.pills}>
        <StatPill
          background={theme.backgroundSelected}
          color={theme.tint}
          label={t.masters.courseCount(master.courseCount)}
        />
        <StatPill
          background={theme.successSurface}
          color={theme.success}
          label={t.masters.studentCount(master.studentCount)}
        />
      </View>
    </Pressable>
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
  listHeader: {
    gap: Spacing.one,
    paddingBottom: Spacing.three,
  },
  headingAccent: {
    fontFamily: Fonts.displayItalic,
  },
  lede: {
    fontFamily: Fonts.sans,
    fontSize: 13,
    lineHeight: 19,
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
