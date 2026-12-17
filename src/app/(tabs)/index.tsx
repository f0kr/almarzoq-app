import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { AppBar } from '@/components/app-bar';
import { Categories } from '@/components/categories';
import { CourseCard } from '@/components/course-card';
import { FeaturedBanner } from '@/components/featured-banner';
import { JournalCard } from '@/components/journal-card';
import { SearchInput } from '@/components/search-input';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { EmptyState, ErrorState, LoadingState, OfflineState } from '@/components/ui/states';
import { Spacing } from '@/constants/theme';
import { useBackToExit } from '@/hooks/use-back-to-exit';
import { useDebounce } from '@/hooks/use-debounce';
import { useOnline } from '@/hooks/use-online';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';
import { useCategories, useHome, usePreloadTabs } from '@/lib/queries';

export default function DiscoverScreen() {
  const theme = useTheme();
  useBackToExit();

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [showFree, setShowFree] = useState(false);
  const debouncedSearch = useDebounce(search, 500);

  const isFiltering = search.trim().length > 0 || categoryId !== null || showFree;

  const categories = useCategories();
  const home = useHome({
    title: debouncedSearch.trim() || undefined,
    categoryId: categoryId ?? undefined,
    free: showFree || undefined,
  });

  // After the first successful load, fetch the other tabs in the background.
  usePreloadTabs(home.isSuccess);

  const online = useOnline();
  // While offline, a new search/filter can't run: it shows the previous
  // results as a placeholder. Don't present those as matches for the new
  // filter: show the offline state instead.
  const waitingOffline = home.isPlaceholderData && (!online || home.fetchStatus === 'paused');
  const courses = waitingOffline ? [] : (home.data?.courses ?? []);
  const featured = !isFiltering ? (home.data?.featured ?? null) : null;
  const resultsLabel = isFiltering
    ? t.discover.resultCount(courses.length)
    : t.discover.popularNow;

  return (
    <ThemedView style={styles.container}>
      <AppBar />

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
            <Categories
              items={categories.data ?? []}
              activeId={categoryId}
              onSelect={setCategoryId}
            />
            {featured && <FeaturedBanner course={featured} />}
            {courses.length > 0 && (
              <ThemedText type="sectionTitle" style={styles.resultsLabel}>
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
            progress={item.progress}
          />
        )}
        ItemSeparatorComponent={() => <View style={{ height: Spacing.four }} />}
        ListFooterComponent={home.isPending || waitingOffline ? null : <JournalCard />}
        refreshControl={
          <RefreshControl
            refreshing={home.isRefetching && !home.isPlaceholderData}
            onRefresh={() => {
              home.refetch();
              categories.refetch();
            }}
            tintColor={theme.tint}
          />
        }
        ListEmptyComponent={
          waitingOffline ? (
            <OfflineState />
          ) : home.isPending ? (
            <LoadingState />
          ) : home.isError ? (
            <ErrorState error={home.error} message={home.error.message} onRetry={() => home.refetch()} />
          ) : home.isPlaceholderData ? (
            // The new filter's results are still on their way.
            <LoadingState />
          ) : (
            <EmptyState title={t.discover.noMatchTitle} subtitle={t.discover.noMatchBody} />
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
  listHeader: {
    gap: Spacing.two,
    paddingBottom: Spacing.two,
  },
  resultsLabel: {
    fontSize: 18,
    marginTop: Spacing.two,
    marginBottom: Spacing.one,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: Spacing.one,
    paddingBottom: Spacing.six,
    flexGrow: 1,
  },
});
