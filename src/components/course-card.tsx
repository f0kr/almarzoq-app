import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { CardMaster } from '@/lib/api';
import { isFreePrice, priceLabel } from '@/lib/format';
import { t } from '@/lib/i18n';

export type CourseCardProps = {
  id: string;
  title: string;
  imageUrl?: string | null;
  category?: string | null;
  masters?: CardMaster[];
  price?: number | null;
  chaptersLength?: number;
  /** When provided, shows a progress bar instead of price. */
  progress?: number | null;
};

export function CourseCard({
  id,
  title,
  imageUrl,
  category,
  masters,
  price,
  chaptersLength,
  progress,
}: CourseCardProps) {
  const theme = useTheme();
  const masterList = masters ?? [];
  const masterLabel = masterList.length
    ? masterList.map((m) => m.name).join(t.common.listSeparator)
    : t.courseCard.unknownMaster;
  const showProgress = progress !== null && progress !== undefined;
  const isFree = isFreePrice(price);
  const paidLabel = isFree ? null : priceLabel(price);

  return (
    <Pressable
      onPress={() => router.push(`/course/${id}`)}
      style={({ pressed }) => pressed && styles.pressed}>
      <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
        <View style={styles.imageWrap}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.image} contentFit="cover" transition={200} />
          ) : (
            <View style={[styles.image, { backgroundColor: theme.backgroundSelected }]} />
          )}
          <View style={[styles.badge, { backgroundColor: theme.background }]}>
            <ThemedText style={styles.badgeText}>{category ?? t.courseCard.uncategorized}</ThemedText>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.masterRow}>
            {masterList.length > 0 && (
              <View style={styles.avatarStack}>
                {masterList.slice(0, 3).map((master, i) => (
                  <View
                    key={i}
                    style={[
                      styles.avatarWrap,
                      { borderColor: theme.backgroundElement, marginStart: i === 0 ? 0 : -8 },
                    ]}>
                    {master.profileUrl ? (
                      <Image
                        source={{ uri: master.profileUrl }}
                        style={styles.avatar}
                        contentFit="cover"
                        transition={150}
                      />
                    ) : (
                      <View style={[styles.avatar, { backgroundColor: theme.tint }]} />
                    )}
                  </View>
                ))}
              </View>
            )}
            <ThemedText
              type="small"
              themeColor="textSecondary"
              numberOfLines={1}
              style={styles.masterLabel}>
              {masterLabel}
            </ThemedText>
          </View>
          <ThemedText type="cardTitle" style={styles.title} numberOfLines={2}>
            {title}
          </ThemedText>

          {showProgress ? (
            <ProgressBar value={progress ?? 0} />
          ) : (
            <>
              {chaptersLength !== undefined && (
                <ThemedText type="small" themeColor="textSecondary">
                  {t.courseCard.chapters(chaptersLength)}
                </ThemedText>
              )}
              <View style={styles.footer}>
                {isFree ? (
                  <View style={[styles.freePill, { backgroundColor: theme.successSurface }]}>
                    <ThemedText style={[styles.freeText, { color: theme.success }]}>
                      {t.common.free}
                    </ThemedText>
                  </View>
                ) : paidLabel ? (
                  <ThemedText style={styles.price}>{paidLabel}</ThemedText>
                ) : (
                  // Keeps "View course" at the end of the row.
                  <View />
                )}
                <ThemedText type="smallBold" style={{ color: theme.tint }}>
                  {`${isFree ? t.courseCard.startNow : t.courseCard.viewCourse} ${t.common.arrow}`}
                </ThemedText>
              </View>
            </>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: 12,
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.85,
  },
  imageWrap: {
    position: 'relative',
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: 14,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 10,
    start: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.chip,
    opacity: 0.92,
  },
  badgeText: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 11,
  },
  body: {
    paddingHorizontal: Spacing.one,
    paddingBottom: Spacing.one,
    gap: Spacing.two,
  },
  masterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  avatarStack: {
    flexDirection: 'row',
  },
  avatarWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  masterLabel: {
    flex: 1,
  },
  title: {
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.one,
  },
  price: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 16,
  },
  freePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.chip,
  },
  freeText: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 12,
  },
});
