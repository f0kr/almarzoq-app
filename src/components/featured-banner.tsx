import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Palette, Radius, Spacing } from '@/constants/theme';
import type { FeaturedCourse } from '@/lib/api';
import { formatPrice } from '@/lib/format';

/**
 * The Discover "Featured" hero — surfaces the most-purchased course, but keeps
 * the "Featured" badge label per the design.
 */
export function FeaturedBanner({ course }: { course: FeaturedCourse }) {
  const metaParts = [
    course.master,
    `${course.chaptersLength} ${course.chaptersLength === 1 ? 'chapter' : 'chapters'}`,
    course.price ? formatPrice(course.price) : 'Free',
  ].filter(Boolean);

  return (
    <Link href={`/course/${course.id}`} asChild>
      <Pressable style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}>
        {course.imageUrl ? (
          <Image source={{ uri: course.imageUrl }} style={styles.image} contentFit="cover" transition={200} />
        ) : (
          <View style={[styles.image, { backgroundColor: Palette.clay }]} />
        )}
        <LinearGradient
          colors={['transparent', 'rgba(31,29,27,0.82)']}
          start={{ x: 0, y: 0.25 }}
          end={{ x: 0, y: 1 }}
          style={styles.overlay}>
          <View style={styles.badge}>
            <ThemedText style={styles.badgeText}>Featured</ThemedText>
          </View>
          <ThemedText type="cardTitle" style={styles.title} numberOfLines={2}>
            {course.title}
          </ThemedText>
          <ThemedText style={styles.meta} numberOfLines={1}>
            {metaParts.join(' · ')}
          </ThemedText>
        </LinearGradient>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: 175,
    borderRadius: Radius.banner,
    overflow: 'hidden',
    marginBottom: Spacing.four,
  },
  pressed: {
    opacity: 0.92,
  },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    padding: Spacing.three,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(252,250,247,0.92)',
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: Radius.chip,
    marginBottom: Spacing.two,
  },
  // The banner text sits on a near-black scrim in both themes, so these stay
  // fixed rather than following the palette.
  badgeText: {
    fontFamily: Fonts.sansSemibold,
    color: Palette.clay,
    fontSize: 10.5,
  },
  title: {
    color: Palette.white,
    marginBottom: 3,
  },
  meta: {
    fontFamily: Fonts.sans,
    color: Palette.white,
    opacity: 0.9,
    fontSize: 12,
  },
});
