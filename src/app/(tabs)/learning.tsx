import { Image } from 'expo-image';
import { useFocusEffect, useRouter, router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { AppBar } from '@/components/app-bar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { DashboardCourse } from '@/lib/api';
import { t } from '@/lib/i18n';
import { useDashboard } from '@/lib/queries';

type Filter = 'all' | 'inProgress' | 'completed';

export default function LearningScreen() {
  const theme = useTheme();
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>('all');
  const dashboard = useDashboard();

  // Tabs stay mounted, so refresh whenever this tab is shown again (progress
  // may have changed in the Player or on the web).
  const { refetch } = dashboard;
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const inProgress = dashboard.data?.coursesInProgress ?? [];
  const completed = dashboard.data?.completedCourses ?? [];

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: t.learning.allCourses },
    { key: 'inProgress', label: t.learning.inProgress },
    { key: 'completed', label: t.learning.completed },
  ];

  const showInProgress = filter !== 'completed';
  const showCompleted = filter !== 'inProgress';
  const nothingAtAll = inProgress.length === 0 && completed.length === 0;

  const empty =
    filter === 'all'
      ? { title: t.learning.emptyAllTitle, body: t.learning.emptyAllBody }
      : filter === 'inProgress'
        ? { title: t.learning.emptyProgressTitle, body: t.learning.emptyProgressBody }
        : { title: t.learning.emptyCompletedTitle, body: t.learning.emptyCompletedBody };

  const visibleCount =
    (showInProgress ? inProgress.length : 0) + (showCompleted ? completed.length : 0);

  return (
    <ThemedView style={styles.container}>
      <AppBar />

      {dashboard.isPending ? (
        <LoadingState />
      ) : dashboard.isError && !dashboard.data ? (
        <ErrorState error={dashboard.error} message={dashboard.error.message} onRetry={() => refetch()} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={dashboard.isRefetching}
              onRefresh={() => refetch()}
              tintColor={theme.tint}
            />
          }>
          <ThemedText type="title" style={styles.heading}>
            {t.learning.titleA}
            <ThemedText type="title" style={[styles.headingAccent, { color: theme.tint }]}>
              {t.learning.titleAccent}
            </ThemedText>
          </ThemedText>

          {!nothingAtAll && (
            <View style={styles.filters} accessibilityRole="tablist">
              {filters.map((f) => {
                const active = filter === f.key;
                return (
                  <Pressable
                    key={f.key}
                    onPress={() => setFilter(f.key)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.filter,
                      {
                        backgroundColor: active ? theme.tint : theme.backgroundElement,
                        borderColor: active ? theme.tint : theme.border,
                      },
                    ]}>
                    <ThemedText
                      style={[
                        styles.filterLabel,
                        { color: active ? theme.onTint : theme.textSecondary },
                      ]}>
                      {f.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          )}

          {visibleCount === 0 ? (
            <EmptyState
              title={empty.title}
              subtitle={empty.body}
              actionLabel={t.learning.discoverCourses}
              onAction={() => router.navigate('/')}
            />
          ) : (
            <>
              {showInProgress && inProgress.length > 0 && (
                <View style={styles.section}>
                  {filter === 'all' && (
                    <ThemedText type="sectionTitle">{t.learning.inProgress}</ThemedText>
                  )}
                  {inProgress.map((course) => (
                    <LearningCard key={course.id} course={course} />
                  ))}
                </View>
              )}
              {showCompleted && completed.length > 0 && (
                <View style={styles.section}>
                  {filter === 'all' && (
                    <ThemedText type="sectionTitle">{t.learning.completed}</ThemedText>
                  )}
                  {completed.map((course) => (
                    <LearningCard key={course.id} course={course} completed />
                  ))}
                </View>
              )}
            </>
          )}
        </ScrollView>
      )}
    </ThemedView>
  );
}

function LearningCard({ course, completed }: { course: DashboardCourse; completed?: boolean }) {
  const theme = useTheme();
  const pct = completed ? 100 : Math.max(0, Math.min(100, Math.round(course.progress ?? 0)));
  const barColor = completed ? theme.success : theme.tint;
  // The API sends a percentage, not a chapter index, so the "Chapter n of m"
  // line is reconstructed from it — clamped so a 0% course still reads as 1.
  const done = Math.round((pct / 100) * course.chaptersLength);
  const nextChapter = Math.min(done + 1, Math.max(course.chaptersLength, 1));

  return (
    <Pressable onPress={() => router.push(`/course/${course.id}`)}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        pressed && { borderColor: theme.borderStrong },
      ]}>
      {course.imageUrl ? (
        <Image
          source={{ uri: course.imageUrl }}
          style={styles.thumb}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View style={[styles.thumb, { backgroundColor: theme.backgroundSelected }]} />
      )}
      <View style={styles.cardBody}>
        {course.category && (
          <ThemedText style={[styles.category, { color: theme.tint }]} numberOfLines={1}>
            {course.category}
          </ThemedText>
        )}
        <ThemedText style={styles.title} numberOfLines={1}>
          {course.title}
        </ThemedText>
        <View style={[styles.track, { backgroundColor: theme.border }]}>
          <View style={[styles.fill, { width: `${pct}%`, backgroundColor: barColor }]} />
        </View>
        <ThemedText
          style={[
            styles.progressLabel,
            { color: completed ? theme.success : theme.textSecondary },
          ]}>
          {completed
            ? t.courseCard.completed
            : t.learning.chapterOf(pct, nextChapter, course.chaptersLength)}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingTop: Spacing.one,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  heading: { marginBottom: -Spacing.two },
  headingAccent: { fontFamily: Fonts.displayItalic },
  filters: { flexDirection: 'row', gap: Spacing.two },
  filter: {
    borderRadius: Radius.chip,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: Spacing.two,
  },
  filterLabel: { fontFamily: Fonts.sansMedium, fontSize: 12.5 },
  section: { gap: 12 },
  card: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: Radius.tile,
    borderWidth: 1,
    padding: 9,
  },
  thumb: { width: 88, height: 88, borderRadius: 11 },
  cardBody: { flex: 1, minWidth: 0, justifyContent: 'center', gap: 5 },
  category: { fontFamily: Fonts.sansSemibold, fontSize: 11 },
  title: { fontFamily: Fonts.sansSemibold, fontSize: 14 },
  track: { height: 6, borderRadius: Radius.chip, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: Radius.chip },
  progressLabel: { fontFamily: Fonts.sans, fontSize: 11.5 },
});
