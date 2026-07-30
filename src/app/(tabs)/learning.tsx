import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Palette, Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { api, type DashboardCourse } from '@/lib/api';

export default function LearningScreen() {
  const insets = useSafeAreaInsets();
  const { data, loading, error, refetch } = useAsync(() => api.dashboard());

  if (loading && !data) {
    return (
      <ThemedView style={styles.container}>
        <LoadingState />
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.container}>
        <ErrorState message={error} onRetry={refetch} />
      </ThemedView>
    );
  }

  const inProgress = data?.coursesInProgress ?? [];
  const completed = data?.completedCourses ?? [];
  const isEmpty = inProgress.length === 0 && completed.length === 0;

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.four }]}>
        <ThemedText type="title" style={styles.heading}>
          My Learning
        </ThemedText>

        {isEmpty ? (
          <EmptyState
            title="No enrolled courses"
            subtitle="Browse the catalog and start learning."
          />
        ) : (
          <>
            {inProgress.length > 0 && (
              <View style={styles.section}>
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  In progress
                </ThemedText>
                {inProgress.map((course) => (
                  <LearningCard key={course.id} course={course} />
                ))}
              </View>
            )}
            {completed.length > 0 && (
              <View style={styles.section}>
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Completed
                </ThemedText>
                {completed.map((course) => (
                  <LearningCard key={course.id} course={course} completed />
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </ThemedView>
  );
}

function LearningCard({ course, completed }: { course: DashboardCourse; completed?: boolean }) {
  const theme = useTheme();
  const pct = Math.max(0, Math.min(100, Math.round(course.progress ?? 0)));
  const barColor = completed ? Palette.sage : theme.tint;

  return (
    <Link href={`/course/${course.id}`} asChild>
      <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
        {course.imageUrl ? (
          <Image source={{ uri: course.imageUrl }} style={styles.thumb} contentFit="cover" transition={150} />
        ) : (
          <View style={[styles.thumb, { backgroundColor: theme.backgroundSelected }]} />
        )}
        <View style={styles.cardBody}>
          {course.category && (
            <ThemedText type="small" style={{ color: theme.tint, fontWeight: '600' }}>
              {course.category}
            </ThemedText>
          )}
          <ThemedText type="smallBold" numberOfLines={1}>
            {course.title}
          </ThemedText>
          <View style={[styles.track, { backgroundColor: theme.border }]}>
            <View style={[styles.fill, { width: `${completed ? 100 : pct}%`, backgroundColor: barColor }]} />
          </View>
          {completed ? (
            <ThemedText type="small" style={{ color: Palette.sage, fontWeight: '600' }}>
              ✓ Completed
            </ThemedText>
          ) : (
            <ThemedText type="small" themeColor="textSecondary">
              {pct}% complete
            </ThemedText>
          )}
        </View>
      </View>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  heading: { fontSize: 34, lineHeight: 40 },
  section: { gap: Spacing.three },
  sectionTitle: { fontSize: 17 },
  card: {
    flexDirection: 'row',
    gap: Spacing.three,
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.two,
  },
  thumb: {
    width: 88,
    height: 88,
    borderRadius: 11,
  },
  cardBody: {
    flex: 1,
    justifyContent: 'center',
    gap: 5,
  },
  track: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
