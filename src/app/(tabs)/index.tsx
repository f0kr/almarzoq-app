import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CourseCard } from '@/components/course-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAsync } from '@/hooks/use-async';
import { api } from '@/lib/api';

export default function DiscoverScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { data, loading, error, refetch } = useAsync(() => api.home());

  const courses = data?.courses ?? [];

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.three },
        ]}
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.eyebrow}>
              ALMARZOQ ACADEMY
            </ThemedText>
            <ThemedText type="title" style={styles.heading}>
              Discover
            </ThemedText>
            <ThemedText themeColor="textSecondary">
              Explore courses crafted by our masters.
            </ThemedText>
          </View>
        }
        renderItem={({ item }) => (
          <CourseCard
            id={item.id}
            title={item.title}
            imageUrl={item.imageUrl}
            price={item.price}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.four }} />}
        refreshControl={
          <RefreshControl
            refreshing={loading && courses.length > 0}
            onRefresh={refetch}
            tintColor={theme.tint}
          />
        }
        ListEmptyComponent={
          loading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : (
            <EmptyState title="No courses yet" subtitle="Check back soon for new courses." />
          )
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
    flexGrow: 1,
  },
  header: {
    gap: Spacing.two,
    marginBottom: Spacing.five,
  },
  eyebrow: {
    letterSpacing: 2,
    fontSize: 11,
  },
  heading: {
    fontSize: 40,
    lineHeight: 44,
  },
});
