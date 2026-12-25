import Ionicons from '@expo/vector-icons/Ionicons';
import { useEvent, useEventListener } from 'expo';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useVideoPlayer, VideoView, type VideoPlayer } from 'expo-video';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BackButton } from '@/components/ui/back-button';
import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { Toast } from '@/components/ui/toast';
import { SHOWS_PURCHASE_INFO } from '@/constants/store-policy';
import { Fonts, Overlay, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useToast } from '@/hooks/use-toast';
import type { PlayerChapter } from '@/lib/api';
import { formatMinutes } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useChapter, useSetChapterProgress } from '@/lib/queries';
import { getResumePosition, saveResumePosition } from '@/lib/resume';

function configurePlayer(player: VideoPlayer) {
  player.loop = false;
  player.timeUpdateEventInterval = 5;
}

/** Seeking mutates the native player object; kept out of render code. */
function seekTo(player: VideoPlayer, seconds: number) {
  player.currentTime = seconds;
}

export default function PlayerScreen() {
  const { courseId, chapterId } = useLocalSearchParams<{
    courseId: string;
    chapterId: string;
  }>();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();

  const chapter = useChapter(courseId, chapterId);
  const data = chapter.data;
  const progress = useSetChapterProgress();

  const player = useVideoPlayer(null, configurePlayer);

  // Swap the source whenever we land on a new (accessible) chapter, and
  // resume from the saved position.
  const playbackUrl = data?.playbackUrl ?? null;
  useEffect(() => {
    player.replace(playbackUrl);
    if (playbackUrl) {
      const resumeAt = getResumePosition(chapterId);
      if (resumeAt > 0) seekTo(player, resumeAt);
    }
  }, [playbackUrl, chapterId, player]);

  const { status } = useEvent(player, 'statusChange', { status: player.status });

  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    saveResumePosition(chapterId, currentTime, player.duration);
  });

  // Finishing the video marks the chapter complete (once per visit).
  const autoCompleted = useRef(false);
  useEffect(() => {
    autoCompleted.current = false;
  }, [chapterId]);

  const setCompleted = (isCompleted: boolean, { announce }: { announce: boolean }) => {
    progress.mutate(
      { courseId, chapterId, isCompleted },
      {
        onSuccess: () => {
          if (!announce || !isCompleted || !data) return;
          toast.show(data.nextChapterId ? t.player.onToNext : t.player.courseFinished);
        },
        onError: () => toast.show(t.player.saveFailed),
      },
    );
  };

  useEventListener(player, 'playToEnd', () => {
    saveResumePosition(chapterId, 0, 0);
    if (!data || data.isCompleted || autoCompleted.current) return;
    autoCompleted.current = true;
    setCompleted(true, { announce: true });
  });

  if (chapter.isPending) {
    return (
      <ThemedView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <LoadingState />
      </ThemedView>
    );
  }

  if (!data) {
    return (
      <ThemedView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[styles.header, { paddingTop: insets.top + Spacing.two }]}>
          <BackButton />
        </View>
        <ErrorState
          error={chapter.error}
          message={chapter.error?.message ?? t.player.lessonNotFound}
          onRetry={() => chapter.refetch()}
        />
      </ThemedView>
    );
  }

  const chapters = data.chapters;
  const doneCount = chapters.filter((c) => c.isCompleted).length;
  const pct = chapters.length ? Math.round((doneCount / chapters.length) * 100) : 0;
  const next = data.nextChapterId ? chapters.find((c) => c.id === data.nextChapterId) : undefined;

  const openChapter = (ch: PlayerChapter) => {
    if (ch.id === chapterId) return;
    if (ch.isLocked) {
      toast.show(SHOWS_PURCHASE_INFO ? t.course.enrollToUnlock : t.course.enrolledOnly);
      return;
    }
    router.replace(`/player/${courseId}/${ch.id}`);
  };

  const length = formatMinutes(data.durationSeconds);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[styles.header, { paddingTop: insets.top + Spacing.two }]}>
        <BackButton />
        <ThemedText type="subtitle" style={styles.headerTitle} numberOfLines={1}>
          {data.courseTitle}
        </ThemedText>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + Spacing.six }]}
        showsVerticalScrollIndicator={false}>
        {/* Video. The player is always mounted with a spinner on top while it
            loads, rather than hidden until ready: hiding it is what left some
            iPhones spinning forever on the web. */}
        <View style={styles.videoWrap}>
          {data.playbackUrl ? (
            <>
              <VideoView
                player={player}
                style={styles.video}
                contentFit="contain"
                nativeControls
                allowsPictureInPicture
              />
              {status === 'loading' && (
                <View style={styles.videoOverlay} pointerEvents="none">
                  <ActivityIndicator color={Overlay.onLetterbox} />
                </View>
              )}
              {status === 'error' && (
                <View style={styles.videoOverlay}>
                  <Ionicons name="alert-circle-outline" size={30} color={Overlay.onLetterbox} />
                  <ThemedText type="small" style={styles.videoNote}>
                    {t.common.somethingWentWrong}
                  </ThemedText>
                  <Pressable
                    onPress={() => player.replace(data.playbackUrl)}
                    accessibilityRole="button"
                    style={styles.retry}>
                    <ThemedText type="smallBold" style={styles.videoNote}>
                      {t.common.tryAgain}
                    </ThemedText>
                  </Pressable>
                </View>
              )}
            </>
          ) : (
            <View style={styles.videoOverlay}>
              <Ionicons
                name={data.isLocked ? 'lock-closed-outline' : 'videocam-off-outline'}
                size={34}
                color={Overlay.onLetterbox}
              />
              <ThemedText type="small" style={styles.videoNote}>
                {data.isLocked ? t.player.locked : t.player.notAvailable}
              </ThemedText>
            </View>
          )}
        </View>

        <View style={styles.body}>
          <ThemedText type="subtitle" style={styles.chapterTitle}>
            {data.title}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.meta}>
            {t.player.chapterOf(data.position + 1, data.chapterCount)}
            {length ? ` · ${length}` : ''}
          </ThemedText>

          {!data.isLocked && (
            <View style={styles.actions}>
              <Pressable
                onPress={() => setCompleted(!data.isCompleted, { announce: true })}
                disabled={progress.isPending}
                hitSlop={{ top: 6, bottom: 6 }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: data.isCompleted, busy: progress.isPending }}
                style={({ pressed }) => [
                  styles.actionBtn,
                  data.isCompleted
                    ? { backgroundColor: theme.playerDone, borderColor: theme.playerDone }
                    : { backgroundColor: theme.backgroundElement, borderColor: theme.borderStrong },
                  pressed && styles.pressed,
                ]}>
                <ThemedText
                  style={[
                    styles.actionLabel,
                    { color: data.isCompleted ? theme.onTint : theme.text },
                  ]}>
                  {data.isCompleted ? t.player.completed : t.player.markComplete}
                </ThemedText>
              </Pressable>

              {next && !next.isLocked && (
                <Pressable
                  onPress={() => openChapter(next)}
                  hitSlop={{ top: 6, bottom: 6 }}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.actionBtn,
                    styles.nextBtn,
                    { backgroundColor: theme.playerNext, borderColor: theme.playerNext },
                    pressed && styles.pressed,
                  ]}>
                  <ThemedText style={[styles.actionLabel, { color: theme.onTint }]}>
                    {t.player.nextLesson}
                  </ThemedText>
                  <DirectionalIcon name="arrow-forward" size={13} color={theme.onTint} />
                </Pressable>
              )}
            </View>
          )}

          {/* Course progress */}
          <View
            style={[styles.track, { backgroundColor: theme.border }]}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: pct }}>
            <View style={[styles.fill, { width: `${pct}%`, backgroundColor: theme.tint }]} />
          </View>
          <ThemedText type="small" themeColor="textSecondary" style={styles.progressLabel}>
            {t.player.courseProgress(pct)}
          </ThemedText>

          {data.group && (
            <>
              <ThemedText type="subtitle" style={styles.listTitle}>
                {t.player.classGroup}
              </ThemedText>
              <LinkRow
                icon={groupIcon(data.group.url)}
                title={data.group.name || t.player.joinGroup}
                url={data.group.url}
              />
            </>
          )}

          {!!data.attachments?.length && (
            <>
              <ThemedText type="subtitle" style={[styles.listTitle, !!data.group && styles.spaced]}>
                {t.player.attachments}
              </ThemedText>
              <View style={styles.list}>
                {data.attachments.map((a) => (
                  <LinkRow key={a.id} icon="document-attach-outline" title={a.name} url={a.url} />
                ))}
              </View>
            </>
          )}

          <ThemedText
            type="subtitle"
            style={[styles.listTitle, (!!data.group || !!data.attachments?.length) && styles.spaced]}>
            {t.player.chapters}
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

      <Toast message={toast.message} bottomOffset={insets.bottom + 40} />
    </ThemedView>
  );
}

function groupIcon(url: string): keyof typeof Ionicons.glyphMap {
  if (url.includes('whatsapp')) return 'logo-whatsapp';
  if (url.includes('t.me')) return 'paper-plane-outline';
  return 'people-outline';
}

/** An external link row: class group or attachment, opened outside the app. */
function LinkRow({
  icon,
  title,
  url,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  url: string;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => Linking.openURL(url).catch(() => {})}
      accessibilityRole="link"
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        pressed && styles.pressed,
      ]}>
      <Ionicons name={icon} size={17} color={theme.tint} />
      <ThemedText style={[styles.rowTitle, { fontFamily: Fonts.sansMedium }]} numberOfLines={1}>
        {title}
      </ThemedText>
      <Ionicons name="open-outline" size={15} color={theme.textMuted} />
    </Pressable>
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
      accessibilityRole="button"
      accessibilityState={{ selected: active, disabled: chapter.isLocked }}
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
            color: active ? theme.onTint : chapter.isLocked ? theme.textMuted : theme.text,
          },
        ]}
        numberOfLines={1}>
        {chapter.title}
      </ThemedText>
      {len ? (
        <ThemedText style={[styles.rowLen, { color: active ? theme.onTint : theme.textSecondary }]}>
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
  headerTitle: { flex: 1, fontSize: 16 },
  scroll: {},
  videoWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: Overlay.letterbox,
  },
  video: { width: '100%', height: '100%' },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  videoNote: { color: Overlay.onLetterbox },
  retry: { paddingHorizontal: Spacing.three, paddingVertical: Spacing.one },
  body: { paddingHorizontal: Spacing.four, paddingTop: Spacing.four },
  chapterTitle: { fontSize: 21, marginBottom: 5 },
  meta: { marginBottom: Spacing.three },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginBottom: Spacing.three },
  // Sized to the label, not the row: they sit under the title, not over it.
  actionBtn: {
    borderRadius: Radius.chip,
    borderWidth: 1,
    paddingVertical: 7,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextBtn: { flexDirection: 'row', gap: 6 },
  actionLabel: { fontFamily: Fonts.sansSemibold, fontSize: 13 },
  track: { height: 7, borderRadius: Radius.chip, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: Radius.chip },
  progressLabel: { marginTop: 7, marginBottom: Spacing.four },
  listTitle: { fontSize: 17, marginBottom: Spacing.three },
  list: { gap: Spacing.two },
  spaced: { marginTop: Spacing.four },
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
  rowLen: { fontFamily: Fonts.sans, fontSize: 11, opacity: 0.75 },
  pressed: { opacity: 0.85 },
});
