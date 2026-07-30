import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientAvatar } from '@/components/gradient-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Toast } from '@/components/ui/toast';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { Fonts, Palette, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAsync } from '@/hooks/use-async';
import { useFavourite } from '@/lib/favourites';
import { api, type CourseChapter } from '@/lib/api';
import { formatPrice } from '@/lib/format';

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { data, loading, error, refetch } = useAsync(() => api.course(id), [id]);
  const { liked, toggle } = useFavourite(id);
  const [toast, setToast] = useState<string | null>(null);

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
        <ErrorState message={error ?? 'Course not found'} onRetry={refetch} />
      </ThemedView>
    );
  }

  const primaryMaster = data.masters[0];
  const masterLabel = data.masters.length
    ? data.masters.map((m) => m.name).join(', ')
    : 'Unknown master';
  const canAccess = data.hasAccess; // free courses grant access immediately
  // The first chapter the student can actually open (free preview or enrolled).
  const firstPlayable = data.chapters.find((c) => !c.isLocked);

  const openChapter = (chapterId: string) => {
    router.push(`/player/${id}/${chapterId}`);
  };

  const onEnroll = () => {
    if (canAccess) {
      if (firstPlayable) openChapter(firstPlayable.id);
      else showToast('No lessons published yet');
    } else {
      // Paid + not enrolled → contact the academy to purchase (Telegram).
      openBrowserAsync(data.enrollContactUrl);
    }
  };

  const ctaLabel = canAccess
    ? data.isFree
      ? 'Start learning'
      : 'Continue learning'
    : `Enroll for ${formatPrice(data.price ?? 0)}`;

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          {data.imageUrl ? (
            <Image source={{ uri: data.imageUrl }} style={styles.heroImage} contentFit="cover" transition={200} />
          ) : (
            <View style={[styles.heroImage, { backgroundColor: theme.backgroundSelected }]} />
          )}
          <LinearGradient
            colors={['rgba(31,29,27,0.42)', 'rgba(31,29,27,0)', theme.background]}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />
          <Pressable
            onPress={() => router.back()}
            style={[styles.roundBtn, { top: insets.top + Spacing.two, left: Spacing.three }]}>
            <Ionicons name="chevron-back" size={20} color={Palette.ink} />
          </Pressable>
          <Pressable
            onPress={toggle}
            style={[styles.roundBtn, { top: insets.top + Spacing.two, right: Spacing.three }]}>
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={20}
              color={liked ? theme.tint : Palette.ink}
            />
          </Pressable>
        </View>

        {/* Body */}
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

          <Pressable
            style={styles.masterRow}
            onPress={() => primaryMaster && router.push(`/master/${primaryMaster.id}`)}
            disabled={!primaryMaster}>
            <GradientAvatar uri={primaryMaster?.profileUrl} size={30} />
            <ThemedText type="small" themeColor="textSecondary">
              By <ThemedText type="smallBold">{masterLabel}</ThemedText>
            </ThemedText>
            {primaryMaster && (
              <Ionicons name="chevron-forward" size={13} color={theme.textMuted} />
            )}
          </Pressable>

          {/* Stats */}
          <View style={[styles.stats, { borderColor: theme.border }]}>
            <Stat value={String(data.chapterCount)} label="Chapters" />
            {data.duration && <Stat value={data.duration} label="Duration" />}
          </View>

          {data.description && (
            <ThemedText themeColor="textSecondary" style={styles.description}>
              {data.description}
            </ThemedText>
          )}

          <ThemedText type="sectionTitle" style={styles.sectionTitle}>
            Chapters
          </ThemedText>
          <View style={styles.chapters}>
            {data.chapters.map((chapter, i) => (
              <ChapterRow
                key={chapter.id}
                chapter={chapter}
                num={i + 1}
                hasAccess={canAccess}
                onPress={() =>
                  chapter.isLocked
                    ? showToast('Enroll to unlock this chapter')
                    : openChapter(chapter.id)
                }
              />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom price bar */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
            paddingBottom: insets.bottom + Spacing.three,
          },
        ]}>
        <View>
          <ThemedText style={styles.priceBig}>
            {data.isFree ? 'Free' : formatPrice(data.price ?? 0)}
          </ThemedText>
          <ThemedText style={[styles.priceSub, { color: theme.textSecondary }]}>
            {data.isFree ? 'no payment needed' : 'one-time'}
          </ThemedText>
        </View>
        <Pressable
          onPress={onEnroll}
          style={({ pressed }) => [
            styles.cta,
            { backgroundColor: canAccess ? theme.success : theme.tint },
            pressed && styles.pressed,
          ]}>
          <ThemedText style={[styles.ctaText, { color: theme.onTint }]}>{ctaLabel}</ThemedText>
        </Pressable>
      </View>

      <Toast message={toast} bottomOffset={insets.bottom + 96} />
    </ThemedView>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.stat}>
      <ThemedText style={styles.statValue}>{value}</ThemedText>
      <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>{label}</ThemedText>
    </View>
  );
}

function ChapterRow({
  chapter,
  num,
  hasAccess,
  onPress,
}: {
  chapter: CourseChapter;
  num: number;
  hasAccess: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const freePreview = chapter.isFree && !hasAccess;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chapterRow,
        { backgroundColor: theme.backgroundElement, borderColor: theme.border },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.chapterNum, { backgroundColor: theme.backgroundAlt }]}>
        <ThemedText style={[styles.chapterNumText, { color: theme.tint }]}>{num}</ThemedText>
      </View>
      <ThemedText
        style={[styles.chapterTitle, chapter.isLocked && { color: theme.textMuted }]}
        numberOfLines={2}>
        {chapter.title}
      </ThemedText>
      {chapter.isLocked ? (
        <Ionicons name="lock-closed" size={16} color={theme.textMuted} />
      ) : freePreview ? (
        <View style={[styles.freePill, { backgroundColor: theme.successSurface }]}>
          <ThemedText style={[styles.freePillText, { color: theme.success }]}>Free</ThemedText>
        </View>
      ) : (
        <Ionicons name="play-circle" size={17} color={theme.tint} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: 120 },
  hero: {
    height: 290,
    position: 'relative',
  },
  heroImage: { width: '100%', height: '100%' },
  roundBtn: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 999,
    backgroundColor: 'rgba(252,250,247,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: Spacing.four,
    marginTop: -Spacing.two,
  },
  catChip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.chip,
    marginBottom: 10,
  },
  catChipText: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 11.5,
  },
  title: {
    marginBottom: 12,
  },
  masterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    marginBottom: Spacing.three,
  },
  stats: {
    flexDirection: 'row',
    gap: 22,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: Spacing.three,
  },
  stat: { gap: 2 },
  statValue: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
  },
  statLabel: {
    fontFamily: Fonts.sans,
    fontSize: 11,
  },
  description: {
    fontSize: 13.5,
    lineHeight: 22,
    marginBottom: Spacing.four,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  chapters: { gap: 9 },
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
  chapterNumText: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
  },
  chapterTitle: {
    flex: 1,
    fontFamily: Fonts.sansMedium,
    fontSize: 13.5,
  },
  freePill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.chip,
  },
  freePillText: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 10.5,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  priceBig: {
    fontFamily: Fonts.display,
    fontSize: 22,
    lineHeight: 26,
  },
  priceSub: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
  },
  cta: {
    marginLeft: 'auto',
    borderRadius: Radius.chip,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  ctaText: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 15,
  },
  pressed: { opacity: 0.85 },
});
