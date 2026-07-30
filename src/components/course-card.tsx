import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Palette, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { CardMaster } from '@/lib/api';
import { formatPrice } from '@/lib/format';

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
    ? masterList.map((m) => m.name).join(', ')
    : 'Unknown master';
  const showProgress = progress !== null && progress !== undefined;
  const isFree = price === 0;

  return (
    <Link href={`/course/${id}`} asChild>
      <Pressable style={({ pressed }) => pressed && styles.pressed}>
        <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <View style={styles.imageWrap}>
            {imageUrl ? (
              <Image source={{ uri: imageUrl }} style={styles.image} contentFit="cover" transition={200} />
            ) : (
              <View style={[styles.image, { backgroundColor: theme.backgroundSelected }]} />
            )}
            <View style={[styles.badge, { backgroundColor: theme.background }]}>
              <ThemedText type="small" style={styles.badgeText}>
                {category ?? 'Uncategorized'}
              </ThemedText>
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
                        { borderColor: theme.backgroundElement, marginLeft: i === 0 ? 0 : -8 },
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
            <ThemedText type="subtitle" style={styles.title} numberOfLines={2}>
              {title}
            </ThemedText>

            {showProgress ? (
              <ProgressBar value={progress ?? 0} />
            ) : (
              <>
                {chaptersLength !== undefined && (
                  <ThemedText type="small" themeColor="textSecondary">
                    {chaptersLength} {chaptersLength === 1 ? 'Chapter' : 'Chapters'}
                  </ThemedText>
                )}
                <View style={styles.footer}>
                  {isFree ? (
                    <View style={styles.freePill}>
                      <ThemedText type="smallBold" style={styles.freeText}>
                        Free
                      </ThemedText>
                    </View>
                  ) : (
                    <ThemedText type="default" style={styles.price}>
                      {formatPrice(price ?? 0)}
                    </ThemedText>
                  )}
                  <ThemedText type="smallBold" style={{ color: theme.tint }}>
                    {isFree ? 'Start now →' : 'View course →'}
                  </ThemedText>
                </View>
              </>
            )}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.two,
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
    top: Spacing.two,
    left: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: 999,
    opacity: 0.95,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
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
    fontSize: 20,
    lineHeight: 26,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.one,
  },
  price: {
    fontWeight: '700',
  },
  freePill: {
    backgroundColor: Palette.sage,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
    borderRadius: 999,
  },
  freeText: {
    color: Palette.sagePale,
  },
});
