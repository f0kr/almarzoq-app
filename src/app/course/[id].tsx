import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientAvatar } from '@/components/gradient-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BackButton } from '@/components/ui/back-button';
import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { Toast } from '@/components/ui/toast';
import { ENROLL_CONTACT } from '@/constants/links';
import { SHOWS_PURCHASE_INFO } from '@/constants/store-policy';
import { Fonts, Overlay, Palette, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useToast } from '@/hooks/use-toast';
import type { CourseChapter, CourseLecture } from '@/lib/api';
import { useFavourite } from '@/lib/favourites';
import { formatDuration, priceLabel } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useChapter, useCourse } from '@/lib/queries';

/**
 * Course detail. Paid enrollment happens outside the app: the CTA opens the
 * academy's Instagram DM (the same link as the web's course page). Free
 * courses and free preview chapters play in-app.
 */
export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { liked, toggle } = useFavourite(id);

  const course = useCourse(id);
  const data = course.data;
  const hasAccess = data?.hasAccess ?? false;

  // Newer backends send per-chapter completion with the course. Older ones
  // don't, so then enrolled students also fetch the first chapter's payload,
  // which lists completion for the whole course.
  const firstChapterId = data?.chapters[0]?.id ?? '';
  const courseHasCompletion = data?.chapters[0]?.isCompleted !== undefined;
  const progress = useChapter(id, firstChapterId, {
    enabled: hasAccess && !!firstChapterId && !courseHasCompletion,
  });

  const { refetch: refetchCourse } = course;
  const { refetch: refetchChapter } = progress;
  const refetchProgress = useCallback(() => {
    if (!courseHasCompletion) refetchChapter();
  }, [courseHasCompletion, refetchChapter]);
  useFocusEffect(
    useCallback(() => {
      refetchCourse();
      if (hasAccess) refetchProgress();
    }, [refetchCourse, refetchProgress, hasAccess]),
  );

  if (course.isPending) {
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
        <BackButton style={[styles.floating, { top: insets.top + Spacing.two, start: Spacing.three }]} />
        <ErrorState
          error={course.error}
          message={course.error?.message ?? t.course.notFound}
          onRetry={() => refetchCourse()}
        />
      </ThemedView>
    );
  }

  const total = data.chapters.length;
  const completedIds = new Set(
    (courseHasCompletion ? data.chapters : (progress.data?.chapters ?? []))
      .filter((c) => c.isCompleted)
      .map((c) => c.id),
  );
  const doneCount = data.chapters.filter((c) => completedIds.has(c.id)).length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;
  const freePreviewCount = data.isFree ? 0 : data.chapters.filter((c) => c.isFree).length;
  const firstFreePreview = data.chapters.find((c) => c.isFree && !c.isLocked);

  // Where the main button goes, mirroring the web's course page:
  // next unfinished lesson → continue; all done → rewatch from lesson 1;
  // nothing started → start.
  const nextIndex = data.chapters.findIndex((c) => !c.isLocked && !completedIds.has(c.id));
  const allDone = total > 0 && doneCount === total;
  const targetIndex = allDone ? 0 : nextIndex;
  const target = targetIndex >= 0 ? data.chapters[targetIndex] : undefined;

  let ctaLabel: string;
  let ctaHint: string | null = null;
  if (!hasAccess) {
    ctaLabel = t.course.contactToEnrollShort;
  } else if (allDone) {
    ctaLabel = t.course.rewatch;
    if (target) ctaHint = t.course.hintFinished(1, total, target.title);
  } else if (doneCount > 0) {
    ctaLabel = t.course.continueLearning;
    if (target) ctaHint = t.course.hintUpNext(targetIndex + 1, total, target.title);
  } else {
    ctaLabel = data.isFree ? t.course.startFree : t.course.startLearning;
    if (target) ctaHint = t.course.hintStartsWith(targetIndex + 1, total, target.title);
  }

  const openChapter = (chapterId: string) => router.push(`/player/${id}/${chapterId}`);

  const onCta = () => {
    if (!hasAccess) {
      Linking.openURL(ENROLL_CONTACT).catch(() => toast.show(t.common.somethingWentWrong));
      return;
    }
    if (target) openChapter(target.id);
    else toast.show(t.course.noLessonsYet);
  };

  const instructors = data.masters;

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={course.isRefetching}
            onRefresh={() => {
              refetchCourse();
              if (hasAccess) refetchProgress();
            }}
            tintColor={theme.tint}
          />
        }>
        {/* Hero */}
        <View style={styles.hero}>
          {data.imageUrl ? (
            <Image
              source={{ uri: data.imageUrl }}
              style={styles.heroImage}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={[styles.heroImage, { backgroundColor: theme.backgroundSelected }]} />
          )}
          <LinearGradient
            colors={[Overlay.scrimLight, Overlay.scrimClear, theme.background]}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />
          <BackButton
            variant="frost"
            style={[styles.floating, { top: insets.top + Spacing.two, start: Spacing.three }]}
          />
          <Pressable
            onPress={toggle}
            accessibilityRole="button"
            accessibilityLabel={liked ? t.course.unlike : t.course.like}
            accessibilityState={{ selected: liked }}
            style={[styles.floating, styles.roundBtn, { top: insets.top + Spacing.two, end: Spacing.three }]}>
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={18}
              color={liked ? Palette.clay : Palette.ink}
            />
          </Pressable>
        </View>

        <View style={styles.body}>
          {data.category && (
            <View style={[styles.catChip, { backgroundColor: theme.backgroundSelected }]}>
              <ThemedText style={[styles.catChipText, { color: theme.tint }]}>
                {data.category}
              </ThemedText>
            </View>
          )}

          <ThemedText type="title" style={styles.title}>
            {data.title}
          </ThemedText>

          {/* Lessons · duration · free previews */}
          <View style={[styles.meta, { borderColor: theme.border }]}>
            <MetaItem icon="book-outline" label={t.course.lessons(total)} />
            {data.duration ? (
              <MetaItem icon="time-outline" label={formatDuration(data.duration)} />
            ) : null}
            {freePreviewCount > 0 && (
              <MetaItem icon="play-circle-outline" label={t.course.freePreviews(freePreviewCount)} />
            )}
          </View>

          {/* Enrollment status */}
          {hasAccess && !data.isFree && (
            <View style={[styles.statusCard, { backgroundColor: theme.successSurface }]}>
              <Ionicons name="checkmark-circle" size={18} color={theme.success} />
              <View style={styles.statusText}>
                <ThemedText style={[styles.statusTitle, { color: theme.success }]}>
                  {t.course.enrolled}
                </ThemedText>
                {total > 0 && (
                  <ThemedText type="small" themeColor="textSecondary">
                    {t.course.lessonsComplete(doneCount, total, pct)}
                  </ThemedText>
                )}
              </View>
            </View>
          )}
          {hasAccess && data.isFree && doneCount > 0 && total > 0 && (
            <ThemedText type="small" themeColor="textSecondary" style={styles.freeProgress}>
              {t.course.lessonsComplete(doneCount, total, pct)}
            </ThemedText>
          )}
          {!hasAccess && firstFreePreview && (
            <Pressable
              onPress={() => openChapter(firstFreePreview.id)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.previewCard,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                pressed && styles.pressed,
              ]}>
              <Ionicons name="play-circle" size={22} color={theme.tint} />
              <View style={styles.statusText}>
                <ThemedText style={[styles.statusTitle, { color: theme.tint }]}>
                  {t.course.watchFreePreview}
                </ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {t.course.orWatchPreview}
                </ThemedText>
              </View>
            </Pressable>
          )}

          {/* About */}
          <ThemedText type="sectionTitle" style={styles.sectionTitle}>
            {t.course.aboutCourse}
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.description}>
            {data.description || t.course.detailsComing}
          </ThemedText>

          {/* Instructors */}
          {instructors.length > 0 && (
            <>
              <ThemedText type="sectionTitle" style={styles.sectionTitle}>
                {instructors.length === 1 ? t.course.yourInstructor : t.course.yourInstructors}
              </ThemedText>
              <View style={styles.instructors}>
                {instructors.map((master) => (
                  <Pressable key={master.id} onPress={() => router.push(`/master/${master.id}`)}
                    style={({ pressed }) => [
                      styles.instructor,
                      { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                      pressed && styles.pressed,
                    ]}>
                    <GradientAvatar uri={master.profileUrl} size={40} />
                    <View style={styles.statusText}>
                      <ThemedText style={styles.instructorName} numberOfLines={1}>
                        {master.name}
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        {t.course.artInstructor}
                      </ThemedText>
                    </View>
                    <DirectionalIcon name="chevron-forward" size={15} color={theme.textMuted} />
                  </Pressable>
                ))}
              </View>
            </>
          )}

          {/* Chapters */}
          <ThemedText type="sectionTitle" style={styles.sectionTitle}>
            {t.course.courseContent}
          </ThemedText>
          {chapterGroups(data.chapters, data.lectures).map((group) => (
            <View key={group.key} style={styles.chapterGroup}>
              {group.title !== null && (
                <ThemedText style={[styles.groupTitle, { color: theme.textSecondary }]}>
                  {group.title || t.course.otherLessons}
                </ThemedText>
              )}
              <View style={styles.chapters}>
                {group.chapters.map(({ chapter, index }) => (
                  <ChapterRow
                    key={chapter.id}
                    chapter={chapter}
                    num={index + 1}
                    hasAccess={hasAccess}
                    isCompleted={completedIds.has(chapter.id)}
                    isNext={hasAccess && chapter.id === target?.id}
                    nextLabel={doneCount > 0 && !allDone ? t.course.continueHere : t.course.startHere}
                    onPress={() =>
                      chapter.isLocked
                        ? toast.show(SHOWS_PURCHASE_INFO ? t.course.enrollToUnlock : t.course.enrolledOnly)
                        : openChapter(chapter.id)
                    }
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom action bar: price + contact (or a plain note where the store
          forbids that), or one full-width play button */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
            paddingBottom: insets.bottom + Spacing.three,
          },
        ]}>
        {!hasAccess && !SHOWS_PURCHASE_INFO ? (
          <View style={styles.notSold}>
            <Ionicons name="lock-closed-outline" size={18} color={theme.textSecondary} />
            <View style={styles.statusText}>
              <ThemedText style={styles.statusTitle}>{t.course.notSoldInApp}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {t.course.alreadyEnrolled}
              </ThemedText>
            </View>
          </View>
        ) : (
          <>
            {!hasAccess && (
              <View style={styles.priceBlock}>
                <ThemedText style={styles.priceBig}>{priceLabel(data.price)}</ThemedText>
                <ThemedText style={[styles.priceSub, { color: theme.textSecondary }]}>
                  {data.isFree ? t.course.noPayment : t.course.oneTime}
                </ThemedText>
              </View>
            )}
            <Pressable
              accessibilityRole={hasAccess ? 'button' : 'link'}
              accessibilityLabel={ctaHint ? `${ctaLabel}. ${ctaHint}` : ctaLabel}
              accessibilityHint={hasAccess ? undefined : t.course.contactNote}
              onPress={onCta}
              style={({ pressed }) => [
                styles.cta,
                hasAccess && styles.ctaFull,
                { backgroundColor: theme.tint },
                pressed && styles.pressed,
              ]}>
              <Ionicons
                name={hasAccess ? 'play' : 'logo-instagram'}
                size={16}
                color={theme.onTint}
              />
              <View style={styles.ctaStack}>
                <ThemedText style={[styles.ctaText, { color: theme.onTint }]} numberOfLines={1}>
                  {ctaLabel}
                </ThemedText>
                {ctaHint && (
                  <ThemedText style={[styles.ctaHint, { color: theme.onTint }]} numberOfLines={1}>
                    {ctaHint}
                  </ThemedText>
                )}
              </View>
            </Pressable>
          </>
        )}
      </View>

      <Toast message={toast.message} bottomOffset={insets.bottom + 96} />
    </ThemedView>
  );
}

type ChapterGroup = {
  key: string;
  /** null = no header (flat list); '' = chapters outside any section. */
  title: string | null;
  chapters: { chapter: CourseChapter; index: number }[];
};

/**
 * Groups chapters into the course's sections, in section order, the way the
 * web course page does. Chapters keep their course-wide numbering. Without
 * sections (or on an older backend) it's one flat, untitled group.
 */
function chapterGroups(chapters: CourseChapter[], lectures?: CourseLecture[]): ChapterGroup[] {
  const indexed = chapters.map((chapter, index) => ({ chapter, index }));
  if (!lectures?.length) return [{ key: 'all', title: null, chapters: indexed }];

  const groups: ChapterGroup[] = lectures.map((lecture) => ({
    key: lecture.id,
    title: lecture.title,
    chapters: indexed.filter(({ chapter }) => chapter.lectureId === lecture.id),
  }));
  const known = new Set(lectures.map((l) => l.id));
  const loose = indexed.filter(({ chapter }) => !chapter.lectureId || !known.has(chapter.lectureId));
  if (loose.length) groups.push({ key: 'loose', title: '', chapters: loose });
  return groups.filter((g) => g.chapters.length > 0);
}

function MetaItem({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.metaItem}>
      <Ionicons name={icon} size={14} color={theme.textSecondary} />
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

function ChapterRow({
  chapter,
  num,
  hasAccess,
  isCompleted,
  isNext,
  nextLabel,
  onPress,
}: {
  chapter: CourseChapter;
  num: number;
  hasAccess: boolean;
  isCompleted: boolean;
  /** The chapter the bottom-bar CTA opens - the second obvious way in. */
  isNext: boolean;
  nextLabel: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const freePreview = chapter.isFree && !hasAccess;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: chapter.isLocked }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chapterRow,
        isNext
          ? { backgroundColor: theme.backgroundSelected, borderColor: theme.tint }
          : { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        pressed && styles.pressed,
      ]}>
      <View
        style={[
          styles.chapterNum,
          {
            backgroundColor: isNext
              ? theme.tint
              : isCompleted
                ? theme.successSurface
                : theme.backgroundAlt,
          },
        ]}>
        {isCompleted && !isNext ? (
          <Ionicons name="checkmark" size={14} color={theme.success} />
        ) : (
          <ThemedText
            style={[styles.chapterNumText, { color: isNext ? theme.onTint : theme.tint }]}>
            {num}
          </ThemedText>
        )}
      </View>
      <ThemedText
        style={[
          styles.chapterTitle,
          isNext && { fontFamily: Fonts.sansSemibold },
          chapter.isLocked && { color: theme.textMuted },
        ]}
        numberOfLines={2}>
        {chapter.title}
      </ThemedText>
      {chapter.isLocked ? (
        <Ionicons name="lock-closed" size={16} color={theme.textMuted} />
      ) : isNext ? (
        <View style={[styles.pill, { backgroundColor: theme.tint }]}>
          <Ionicons name="play" size={10} color={theme.onTint} />
          <ThemedText style={[styles.pillText, { color: theme.onTint }]}>{nextLabel}</ThemedText>
        </View>
      ) : freePreview ? (
        <View style={[styles.pill, { backgroundColor: theme.successSurface }]}>
          <ThemedText style={[styles.pillText, { color: theme.success }]}>
            {t.course.freePreview}
          </ThemedText>
        </View>
      ) : (
        <Ionicons name="play-circle-outline" size={20} color={theme.tint} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: {},
  hero: { height: 290, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  floating: { position: 'absolute', zIndex: 1 },
  roundBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.chip,
    backgroundColor: Overlay.frost,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { paddingHorizontal: Spacing.four, marginTop: -Spacing.two },
  catChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.chip,
    marginBottom: 10,
  },
  catChipText: { fontFamily: Fonts.sansSemibold, fontSize: 11.5 },
  title: { marginBottom: 12 },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 18,
    rowGap: 6,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: Spacing.three,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: Radius.tile,
    padding: 14,
    marginBottom: Spacing.three,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Radius.tile,
    borderWidth: 1,
    padding: 14,
    marginBottom: Spacing.three,
  },
  statusText: { flex: 1, minWidth: 0, gap: 2 },
  statusTitle: { fontFamily: Fonts.sansSemibold, fontSize: 14 },
  freeProgress: { marginBottom: Spacing.three },
  description: { fontSize: 13.5, lineHeight: 22, marginBottom: Spacing.four },
  sectionTitle: { fontSize: 18, marginBottom: 12 },
  instructors: { gap: 9, marginBottom: Spacing.four },
  instructor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Radius.tile,
    borderWidth: 1,
    padding: 12,
  },
  instructorName: { fontFamily: Fonts.sansSemibold, fontSize: 14 },
  chapters: { gap: 9 },
  chapterGroup: { gap: 10, marginBottom: Spacing.three },
  groupTitle: { fontFamily: Fonts.sansSemibold, fontSize: 13, paddingHorizontal: 2 },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Radius.chapter,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  chapterNum: {
    width: 26,
    height: 26,
    borderRadius: Radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterNumText: { fontFamily: Fonts.sansBold, fontSize: 12 },
  chapterTitle: { flex: 1, fontFamily: Fonts.sansMedium, fontSize: 13.5 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.chip,
  },
  pillText: { fontFamily: Fonts.sansSemibold, fontSize: 10.5 },
  bottomBar: {
    position: 'absolute',
    start: 0,
    end: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    borderTopWidth: 1,
  },
  notSold: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  priceBlock: { flexShrink: 0 },
  priceBig: { fontFamily: Fonts.sansBold, fontSize: 20, lineHeight: 26 },
  priceSub: { fontFamily: Fonts.sans, fontSize: 11.5 },
  cta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: Radius.chip,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
  },
  ctaFull: { paddingVertical: 12 },
  ctaStack: { alignItems: 'center', flexShrink: 1 },
  ctaText: { fontFamily: Fonts.sansSemibold, fontSize: 15 },
  ctaHint: { fontFamily: Fonts.sansMedium, fontSize: 11.5, opacity: 0.85, marginTop: 1 },
  pressed: { opacity: 0.85 },
});
