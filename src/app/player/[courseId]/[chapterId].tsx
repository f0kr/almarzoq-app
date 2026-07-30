import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Toast } from '@/components/ui/toast';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { api, type PlayerChapter } from '@/lib/api';
import { formatMinutes } from '@/lib/format';

export default function PlayerScreen() {
  const { courseId, chapterId } = useLocalSearchParams<{
    courseId: string;
    chapterId: string;
  }>();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const { data, loading, error, refetch } = useAsync(
    () => api.chapter(courseId, chapterId),
    [courseId, chapterId],
  );

  // Local mirror of completion so the button + progress bar react instantly.
  const [chapters, setChapters] = useState<PlayerChapter[]>([]);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (data) {
      setChapters(data.chapters);
      setCompleted(data.isCompleted);
    }
  }, [data]);

  const player = useVideoPlayer(null, (p) => {
    p.loop = false;
  });

  // Swap the source whenever we land on a new (accessible) chapter.
  useEffect(() => {
    player.replace(data?.playbackUrl ?? null);
  }, [data?.playbackUrl, player]);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 1900);
  };

  if (loading && !data) {
    return (
      <ThemedView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <LoadingState />
      </ThemedView>
    );
  }

  if (error || !data) {
    return (
      <ThemedView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <ErrorState message={error ?? 'Chapter not found'} onRetry={refetch} />
      </ThemedView>
    );
  }

  const doneCount = chapters.filter((c) => c.isCompleted).length;
  const pct = chapters.length
    ? Math.round((doneCount / chapters.length) * 100)
    : 0;

  const openChapter = (ch: PlayerChapter) => {
    if (ch.id === chapterId) return;
    if (ch.isLocked) {
      showToast('Enroll to unlock this chapter');
      return;
    }
    router.replace(`/player/${courseId}/${ch.id}`);
  };

  const toggleComplete = async () => {
    const next = !completed;
    setSaving(true);
    setCompleted(next); // optimistic
    setChapters((prev) =>
      prev.map((c) => (c.id === chapterId ? { ...c, isCompleted: next } : c)),
    );
    try {
      await api.setChapterProgress(courseId, chapterId, next);
      if (next && data.nextChapterId) {
        showToast('Nice — on to the next chapter');
      }
    } catch {
      setCompleted(!next); // revert
      setChapters((prev) =>
        prev.map((c) => (c.id === chapterId ? { ...c, isCompleted: !next } : c)),
      );
      showToast('Could not save progress');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.two }]}>
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <Ionicons name="chevron-back" size={18} color={theme.text} />
        </Pressable>
        <ThemedText type="subtitle" style={styles.headerTitle} numberOfLines={1}>
          {data.courseTitle}
        </ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Video */}
        <View style={styles.videoWrap}>
          {data.playbackUrl ? (
            <VideoView
              player={player}
              style={styles.video}
              contentFit="contain"
              nativeControls
            />
          ) : (
            <View style={styles.video}>
              <Ionicons
                name="videocam-off-outline"
                size={34}
                color="rgba(252,250,247,0.7)"
              />
              <ThemedText type="small" style={styles.videoNote}>
                This lesson isn’t available yet
              </ThemedText>
            </View>
          )}
        </View>

        <View style={styles.body}>
          <ThemedText type="subtitle" style={styles.chapterTitle}>
            {data.title}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.meta}>
            Chapter {data.position + 1} of {data.chapterCount}
            {formatMinutes(data.durationSeconds)
              ? ` · ${formatMinutes(data.durationSeconds)}`
              : ''}
          </ThemedText>

          <Pressable
            onPress={toggleComplete}
            disabled={saving}
            style={({ pressed }) => [
              styles.markBtn,
              completed
                ? { backgroundColor: theme.success, borderColor: theme.success }
                : { backgroundColor: theme.backgroundElement, borderColor: theme.borderStrong },
              pressed && styles.pressed,
            ]}>
            <ThemedText
              style={[styles.markLabel, { color: completed ? theme.onTint : theme.text }]}>
              {completed ? 'Completed ✓' : 'Mark as complete'}
            </ThemedText>
          </Pressable>

          {/* Course progress */}
          <View style={[styles.track, { backgroundColor: theme.border }]}>
            <View style={[styles.fill, { width: `${pct}%`, backgroundColor: theme.tint }]} />
          </View>
          <ThemedText type="small" themeColor="textSecondary" style={styles.progressLabel}>
            Course progress · {pct}%
          </ThemedText>

          <ThemedText type="subtitle" style={styles.upNext}>
            Up next
          </ThemedText>
          <View style={styles.list}>
            {chapters.map((ch) => (
              <ChapterRow
                key={ch.id}
                chapter={ch}
                active={ch.id === chapterId}
                onPress={() => openChapter(ch)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <Toast message={toast} bottomOffset={insets.bottom + 40} />
    </ThemedView>
  );
}

function ChapterRow({
  chapter,
  active,
  onPress,
}: {
  chapter: PlayerChapter;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const len = formatMinutes(chapter.durationSeconds);

  const iconColor = active
    ? theme.onTint
    : chapter.isLocked
      ? theme.textMuted
      : chapter.isCompleted
        ? theme.success
        : theme.textSecondary;

  const icon = active
    ? 'play-circle'
    : chapter.isLocked
      ? 'lock-closed'
      : chapter.isCompleted
        ? 'checkmark-circle'
        : 'play-circle-outline';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        active
          ? { backgroundColor: theme.tint, borderColor: theme.tint }
          : { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        pressed && !active && styles.pressed,
      ]}>
      <Ionicons name={icon} size={16} color={iconColor} />
      <ThemedText
        style={[
          styles.rowTitle,
          {
            fontFamily: active ? Fonts.sansSemibold : Fonts.sansMedium,
            color: active
              ? theme.onTint
              : chapter.isLocked
                ? theme.textMuted
                : theme.text,
          },
        ]}
        numberOfLines={1}>
        {chapter.title}
      </ThemedText>
      {len ? (
        <ThemedText
          style={[styles.rowLen, { color: active ? theme.onTint : theme.textSecondary }]}>
          {len}
        </ThemedText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { flex: 1, fontSize: 16 },
  scroll: { paddingBottom: Spacing.six },
  videoWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    // Fixed letterbox — video always sits on dark, in either theme.
    backgroundColor: '#26231f',
  },
  video: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  videoNote: { color: 'rgba(252,250,247,0.7)' },
  body: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
  },
  chapterTitle: { fontSize: 21, marginBottom: 5 },
  meta: { marginBottom: Spacing.three },
  markBtn: {
    borderRadius: Radius.chip,
    borderWidth: 1,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  markLabel: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 14,
  },
  track: {
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 999 },
  progressLabel: { marginTop: 7, marginBottom: Spacing.four },
  upNext: { fontSize: 17, marginBottom: Spacing.three },
  list: { gap: Spacing.two },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  rowTitle: { flex: 1, fontSize: 13 },
  rowLen: {
    fontFamily: Fonts.sans,
    fontSize: 11,
    opacity: 0.75,
  },
  pressed: { opacity: 0.85 },
});
