import { Image } from 'expo-image';
import { Link, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientAvatar } from '@/components/gradient-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Wordmark } from '@/components/wordmark';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { api, type DashboardCourse } from '@/lib/api';
import { useSession } from '@/lib/session';

export default function LearningScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useSession();
  const { data, loading, error, refetch } = useAsync(() => api.dashboard());

  const inProgress = data?.coursesInProgress ?? [];
  const completed = data?.completedCourses ?? [];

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
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="title" style={styles.heading}>
            My{' '}
            <ThemedText style={[styles.headingAccent, { color: theme.tint }]}>Learning</ThemedText>
          </ThemedText>

          <View style={styles.section}>
            <ThemedText type="sectionTitle">In progress</ThemedText>
            {inProgress.length > 0 ? (
              inProgress.map((course) => <LearningCard key={course.id} course={course} />)
            ) : (
              <EmptyState
                title="Nothing in progress yet"
                actionLabel="discover courses"
                onAction={() => router.push('/(tabs)')}
              />
            )}
          </View>

          {completed.length > 0 && (
            <View style={styles.section}>
              <ThemedText type="sectionTitle">Completed</ThemedText>
              {completed.map((course) => (
                <LearningCard key={course.id} course={course} completed />
              ))}
            </View>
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
    <Link href={`/course/${course.id}`} asChild>
      <Pressable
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
            style={[styles.progressLabel, { color: completed ? theme.success : theme.textSecondary }]}>
            {completed
              ? '✓ Completed'
              : `${pct}% · Chapter ${nextChapter} of ${course.chaptersLength}`}
          </ThemedText>
        </View>
      </Pressable>
    </Link>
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
  content: {
    paddingHorizontal: 20,
    paddingTop: Spacing.one,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  heading: { marginBottom: Spacing.one },
  headingAccent: {
    fontFamily: Fonts.displayItalic,
    fontSize: 25,
  },
  section: { gap: 12 },
  card: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: Radius.tile,
    borderWidth: 1,
    padding: 9,
  },
  thumb: {
    width: 88,
    height: 88,
    borderRadius: 11,
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    gap: 5,
  },
  category: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 11,
  },
  title: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 14,
  },
  track: {
    height: 6,
    borderRadius: Radius.chip,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.chip,
  },
  progressLabel: {
    fontFamily: Fonts.sans,
    fontSize: 11.5,
  },
});
