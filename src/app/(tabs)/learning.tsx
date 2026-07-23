import { Link } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourseCard } from '@/components/course-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { api, type DashboardCourse } from '@/lib/api';
import { useSession } from '@/lib/session';

export default function LearningScreen() {
  const insets = useSafeAreaInsets();
  const { isSignedIn, isLoading } = useSession();

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <LoadingState />
      </ThemedView>
    );
  }

  if (!isSignedIn) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.center}>
          <ThemedText type="subtitle" style={styles.centerText}>
            Track your progress
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.centerText}>
            Sign in to see the courses you&apos;re enrolled in and pick up where you left off.
          </ThemedText>
          <View style={styles.action}>
            <Link href="/sign-in" asChild>
              <Button title="Sign in" />
            </Link>
          </View>
        </View>
      </ThemedView>
    );
  }

  return <LearningList topInset={insets.top} />;
}

function LearningList({ topInset }: { topInset: number }) {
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

  if (isEmpty) {
    return (
      <ThemedView style={styles.container}>
        <EmptyState
          title="No enrolled courses"
          subtitle="Browse the catalog and start learning."
        />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topInset + Spacing.three }]}>
        <ThemedText type="title" style={styles.heading}>
          My Learning
        </ThemedText>

        <Section title="In progress" courses={inProgress} />
        <Section title="Completed" courses={completed} />
      </ScrollView>
    </ThemedView>
  );
}

function Section({ title, courses }: { title: string; courses: DashboardCourse[] }) {
  if (courses.length === 0) return null;
  return (
    <View style={styles.section}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.sectionTitle}>
        {title.toUpperCase()}
      </ThemedText>
      {courses.map((course) => (
        <CourseCard
          key={course.id}
          id={course.id}
          title={course.title}
          imageUrl={course.imageUrl}
          category={course.category}
          masters={course.masters}
          progress={course.progress}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  heading: {
    fontSize: 40,
    lineHeight: 44,
  },
  section: {
    gap: Spacing.three,
  },
  sectionTitle: {
    letterSpacing: 1.5,
    fontSize: 12,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    gap: Spacing.three,
  },
  centerText: {
    textAlign: 'center',
  },
  action: {
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.four,
    marginTop: Spacing.two,
  },
});
