import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientAvatar } from '@/components/gradient-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Palette, Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { api, type Master } from '@/lib/api';

export default function MastersScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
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

  if (loading && !data) {
    return (
      <ThemedView style={styles.container}>
        <LoadingState />
      </ThemedView>
    );
  }

  if (error && !data) {
    return (
      <ThemedView style={styles.container}>
        <ErrorState message={error} onRetry={refetch} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.three }]}>
        <ThemedText type="small" themeColor="textSecondary" style={styles.eyebrow}>
          MASTERS
        </ThemedText>
        <ThemedText type="title" style={styles.heading}>
          Meet the masters
        </ThemedText>
        <ThemedText themeColor="textSecondary">
          Explore the mentors behind our courses.
        </ThemedText>
        <View
          style={[
            styles.field,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <Ionicons name="search" size={18} color={theme.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search masters by name, title, or bio"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }]}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={masters}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        renderItem={({ item }) => <MasterCard master={item} />}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.three }} />}
        ListEmptyComponent={
          <EmptyState
            title={query ? 'No masters match your search' : 'No masters yet'}
            subtitle={
              query
                ? 'Try a different name, title, or keyword.'
                : 'New mentors are on the way. Check back soon.'
            }
          />
        }
      />
    </ThemedView>
  );
}

function MasterCard({ master }: { master: Master }) {
  const theme = useTheme();

  return (
    <Link href={`/master/${master.id}`} asChild>
      <Pressable style={({ pressed }) => pressed && styles.pressed}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <View style={[styles.accent, { backgroundColor: theme.tint }]} />
          <GradientAvatar uri={master.profileUrl} size={60} radius={16} />

          <View style={styles.cardBody}>
            <View style={styles.metaRow}>
              <View style={[styles.teacherBadge, { backgroundColor: theme.tint }]}>
                <ThemedText type="small" style={styles.teacherBadgeText}>
                  Teacher
                </ThemedText>
              </View>
              <ThemedText type="small" themeColor="textSecondary" numberOfLines={1} style={styles.flex}>
                {master.title ?? 'Title coming soon'}
              </ThemedText>
            </View>

            <ThemedText type="subtitle" style={styles.name} numberOfLines={1}>
              {master.name}
            </ThemedText>

            <View style={styles.pills}>
              <StatPill
                color={theme.tint}
                label={`${master.courseCount} ${master.courseCount === 1 ? 'course' : 'courses'}`}
              />
              <StatPill
                color={Palette.sage}
                label={`${master.studentCount} ${master.studentCount === 1 ? 'student' : 'students'}`}
              />
            </View>

            {master.bio && (
              <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
                {master.bio}
              </ThemedText>
            )}
          </View>

          <Ionicons name="chevron-forward" size={20} color={theme.tint} />
        </View>
      </Pressable>
    </Link>
  );
}

function StatPill({ color, label }: { color: string; label: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.statPill, { backgroundColor: theme.background, borderColor: theme.border }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  eyebrow: {
    letterSpacing: 2,
    fontSize: 11,
  },
  heading: {
    fontSize: 36,
    lineHeight: 40,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    height: 46,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    marginTop: Spacing.two,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  content: {
    padding: Spacing.four,
    paddingTop: Spacing.three,
    flexGrow: 1,
  },
  pressed: {
    opacity: 0.9,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.three,
    paddingLeft: Spacing.four,
    overflow: 'hidden',
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  avatarWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  cardBody: {
    flex: 1,
    gap: Spacing.one,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  flex: {
    flex: 1,
  },
  teacherBadge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: 999,
  },
  teacherBadgeText: {
    color: Palette.cream,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  name: {
    fontSize: 22,
    lineHeight: 28,
  },
  pills: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginVertical: Spacing.one,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
