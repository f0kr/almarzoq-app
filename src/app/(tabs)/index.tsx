import { Link } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Categories } from '@/components/categories';
import { CourseCard } from '@/components/course-card';
import { FeaturedBanner } from '@/components/featured-banner';
import { GradientAvatar } from '@/components/gradient-avatar';
import { SearchInput } from '@/components/search-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/states';
import { Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { useDebounce } from '@/hooks/use-debounce';
import { useSession } from '@/lib/session';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';

export default function DiscoverScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useSession();

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [showFree, setShowFree] = useState(false);
  const debouncedSearch = useDebounce(search, 700);

  const isFiltering = search.trim().length > 0 || categoryId !== null || showFree;

  const categoriesState = useAsync(() => api.categories());
  const { data, loading, error, refetch } = useAsync(
    () =>
      api.home({
        title: debouncedSearch.trim() || undefined,
        categoryId: categoryId ?? undefined,
        free: showFree || undefined,
      }),
    [debouncedSearch, categoryId, showFree],
  );

  const courses = data?.courses ?? [];
  const categories = categoriesState.data?.categories ?? [];
  const featured = !isFiltering ? (data?.featured ?? null) : null;
  const resultsLabel = isFiltering
    ? `${courses.length} ${courses.length === 1 ? 'course' : 'courses'}`
    : 'Popular now';

  return (
    <ThemedView style={styles.container}>
      {/* Fixed app bar: brand on the left, profile on the right */}
      <View
        style={[
          styles.appBar,
          { paddingTop: insets.top + Spacing.two, borderBottomColor: theme.border },
        ]}>
        <ThemedText type="smallBold" style={styles.brand} numberOfLines={1}>
          ALMRZOQ ACADEMY
        </ThemedText>

        <Link href="/account" asChild>
          <Pressable hitSlop={8} style={styles.avatarButton}>
            <GradientAvatar uri={user?.imageUrl} size={38} style={styles.avatarRing} />
          </Pressable>
        </Link>
      </View>

      <FlatList
        data={courses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <SearchInput
              value={search}
              onChangeText={setSearch}
              showFree={showFree}
              onToggleFree={() => setShowFree((prev) => !prev)}
            />
            <Categories items={categories} activeId={categoryId} onSelect={setCategoryId} />
            {featured && <FeaturedBanner course={featured} />}
            {courses.length > 0 && (
              <ThemedText type="subtitle" style={styles.resultsLabel}>
                {resultsLabel}
              </ThemedText>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <CourseCard
            id={item.id}
            title={item.title}
            imageUrl={item.imageUrl}
            category={item.category}
            masters={item.masters}
            price={item.price}
            chaptersLength={item.chaptersLength}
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
            <EmptyState
              title="No courses found"
              subtitle="Try a different search or category."
            />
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
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  brand: {
    fontSize: 15,
    letterSpacing: 1.5,
  },
  avatarButton: {
    borderRadius: 999,
  },
  avatarRing: {
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  listHeader: {
    gap: Spacing.two,
    paddingBottom: Spacing.three,
  },
  resultsLabel: {
    fontSize: 18,
    marginTop: Spacing.two,
    marginBottom: Spacing.two,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.six,
    flexGrow: 1,
  },
});
