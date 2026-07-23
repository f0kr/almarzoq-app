import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAsync } from '@/hooks/use-async';
import { api, type CourseChapter } from '@/lib/api';

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const { data, loading, error, refetch } = useAsync(() => api.course(id), [id]);

  if (loading && !data) {
    return (
      <ThemedView style={styles.container}>
        <LoadingState />
      </ThemedView>
    );
  }

  if (error || !data) {
    return (
      <ThemedView style={styles.container}>
        <ErrorState message={error ?? 'Course not found'} onRetry={refetch} />
      </ThemedView>
    );
  }

  const masterLabel = data.masters.length ? data.masters.join(', ') : 'Unknown master';

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: data.category ?? 'Course' }} />
      <ScrollView contentContainerStyle={styles.content}>
        {data.imageUrl ? (
          <Image source={{ uri: data.imageUrl }} style={styles.hero} contentFit="cover" transition={200} />
        ) : (
          <View style={[styles.hero, { backgroundColor: theme.backgroundSelected }]} />
        )}

        <View style={styles.body}>
          <ThemedText type="small" themeColor="textSecondary">
            {masterLabel}
          </ThemedText>
          <ThemedText type="title" style={styles.title}>
            {data.title}
          </ThemedText>

          {data.description && (
            <ThemedText themeColor="textSecondary" style={styles.description}>
              {data.description}
            </ThemedText>
          )}

          <View style={styles.chapters}>
            <ThemedText type="small" themeColor="textSecondary" style={styles.chaptersTitle}>
              {data.chapters.length} {data.chapters.length === 1 ? 'CHAPTER' : 'CHAPTERS'}
            </ThemedText>
            {data.chapters.map((chapter, index) => (
              <ChapterRow key={chapter.id} chapter={chapter} index={index + 1} />
            ))}
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

function ChapterRow({ chapter, index }: { chapter: CourseChapter; index: number }) {
  const theme = useTheme();
  return (
    <View style={[styles.chapterRow, { borderColor: theme.border }]}>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.chapterIndex}>
        {String(index).padStart(2, '0')}
      </ThemedText>
      <ThemedText style={styles.chapterTitle} numberOfLines={2}>
        {chapter.title}
      </ThemedText>
      <Ionicons
        name={chapter.isLocked ? 'lock-closed' : 'play-circle-outline'}
        size={20}
        color={chapter.isLocked ? theme.textSecondary : theme.tint}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: Spacing.six,
  },
  hero: {
    width: '100%',
    aspectRatio: 16 / 10,
  },
  body: {
    padding: Spacing.four,
    gap: Spacing.two,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
  },
  description: {
    marginTop: Spacing.two,
    lineHeight: 24,
  },
  chapters: {
    marginTop: Spacing.four,
    gap: Spacing.two,
  },
  chaptersTitle: {
    letterSpacing: 1.5,
    fontSize: 12,
    marginBottom: Spacing.one,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  chapterIndex: {
    width: 24,
  },
  chapterTitle: {
    flex: 1,
  },
});
