import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GradientAvatar } from '@/components/gradient-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { Fonts, Gradients, Palette, Radius, Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { api, type HomeCourse } from '@/lib/api';
import { formatPrice } from '@/lib/format';

/** socialLinks are stored as "label|url" pairs. */
function parseLink(raw: string): { label: string; url: string; icon: keyof typeof Ionicons.glyphMap } {
  const [labelPart, urlPart] = raw.split('|');
  const url = urlPart ?? labelPart;
  const lower = url.toLowerCase();
  let icon: keyof typeof Ionicons.glyphMap = 'link';
  const label = labelPart || 'Website';
  if (lower.includes('instagram')) icon = 'logo-instagram';
  else if (lower.includes('twitter') || lower.includes('x.com')) icon = 'logo-twitter';
  else if (lower.includes('youtube')) icon = 'logo-youtube';
  else if (lower.includes('facebook')) icon = 'logo-facebook';
  else if (lower.includes('linkedin')) icon = 'logo-linkedin';
  return { label, url, icon };
}

export default function MasterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, loading, error, refetch } = useAsync(() => api.master(id), [id]);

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
        <ErrorState message={error ?? 'Master not found'} onRetry={refetch} />
      </ThemedView>
    );
  }

  const firstName = data.name.split(' ')[0];

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.cover}>
          {data.coverUrl ? (
            <Image source={{ uri: data.coverUrl }} style={styles.coverImage} contentFit="cover" />
          ) : (
            <LinearGradient
              colors={Gradients.cover}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0.6 }}
              style={styles.coverImage}
            />
          )}
          {/* Floating back button — the cover runs under the status bar, so the
              design gives this a fixed cream pill rather than a themed one. */}
          <Pressable
            onPress={() => router.back()}
            accessibilityLabel="Go back"
            style={[styles.backBtn, { top: insets.top + Spacing.two }]}>
            <Ionicons name="chevron-back" size={17} color={Palette.ink} />
          </Pressable>
        </View>

        <View style={styles.body}>
          <GradientAvatar
            uri={data.profileUrl}
            size={88}
            radius={22}
            style={[styles.avatar, { borderColor: theme.backgroundElement }]}
          />

          <View style={styles.badges}>
            <Badge
              label="Master"
              background={theme.backgroundAlt}
              color={theme.textSecondary}
              border={theme.border}
            />
            <Badge
              label={`${data.courseCount} ${data.courseCount === 1 ? 'course' : 'courses'}`}
              background={theme.backgroundSelected}
              color={theme.tint}
            />
            <Badge
              label={`${data.studentCount} ${data.studentCount === 1 ? 'student' : 'students'}`}
              background={theme.successSurface}
              color={theme.success}
            />
          </View>

          <ThemedText style={styles.name}>{data.name}</ThemedText>
          <ThemedText style={[styles.spec, { color: theme.textSecondary }]}>
            {data.title ?? 'Title coming soon'}
          </ThemedText>

          {data.socialLinks.length > 0 && (
            <View style={styles.social}>
              {data.socialLinks.map((raw) => {
                const { label, url, icon } = parseLink(raw);
                return (
                  <Pressable
                    key={raw}
                    onPress={() => openBrowserAsync(url)}
                    style={({ pressed }) => [
                      styles.socialPill,
                      { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                      pressed && styles.pressed,
                    ]}>
                    <Ionicons name={icon} size={14} color={theme.textSecondary} />
                    <ThemedText style={[styles.socialLabel, { color: theme.textSecondary }]}>
                      {label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          )}

          {data.bio && (
            <>
              <ThemedText type="sectionTitle" style={styles.sectionTitle}>
                About
              </ThemedText>
              <ThemedText style={[styles.bio, { color: theme.textSecondary }]}>
                {data.bio}
              </ThemedText>
            </>
          )}

          {data.courses.length > 0 && (
            <>
              <ThemedText type="sectionTitle" style={styles.sectionTitle}>
                Courses by {firstName}
              </ThemedText>
              <View style={styles.grid}>
                {data.courses.map((course) => (
                  <CourseTile key={course.id} course={course} />
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

function Badge({
  label,
  background,
  color,
  border,
}: {
  label: string;
  background: string;
  color: string;
  border?: string;
}) {
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: background },
        border ? { borderWidth: 1, borderColor: border } : null,
      ]}>
      <ThemedText style={[styles.badgeText, { color }]}>{label}</ThemedText>
    </View>
  );
}

/** Compact two-up course tile — the design's master-profile grid item. */
function CourseTile({ course }: { course: HomeCourse }) {
  const theme = useTheme();
  const isFree = course.price === 0;

  return (
    <Link href={`/course/${course.id}`} asChild>
      <Pressable
        style={({ pressed }) => [
          styles.tile,
          { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          pressed && { borderColor: theme.borderStrong },
        ]}>
        {course.imageUrl ? (
          <Image source={{ uri: course.imageUrl }} style={styles.tileImage} contentFit="cover" />
        ) : (
          <View style={[styles.tileImage, { backgroundColor: theme.backgroundSelected }]} />
        )}
        <ThemedText style={styles.tileTitle} numberOfLines={2}>
          {course.title}
        </ThemedText>
        <ThemedText
          style={[styles.tilePrice, { color: isFree ? theme.success : theme.text }]}>
          {isFree ? 'Free' : formatPrice(course.price ?? 0)}
        </ThemedText>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: Spacing.six },
  cover: {
    width: '100%',
    height: 150,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  backBtn: {
    position: 'absolute',
    left: Spacing.three,
    width: 38,
    height: 38,
    borderRadius: Radius.chip,
    backgroundColor: 'rgba(252,250,247,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 20,
    marginTop: -42,
  },
  avatar: {
    borderWidth: 4,
    marginBottom: 12,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: Radius.chip,
  },
  badgeText: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 11,
  },
  name: {
    fontFamily: Fonts.display,
    fontSize: 24,
    lineHeight: 28,
    marginBottom: 3,
  },
  spec: {
    fontFamily: Fonts.sans,
    fontSize: 13,
  },
  social: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: 12,
  },
  socialPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: Radius.chip,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  socialLabel: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 11,
  },
  pressed: { opacity: 0.85 },
  sectionTitle: {
    marginTop: 22,
    marginBottom: Spacing.two,
  },
  bio: {
    fontFamily: Fonts.sans,
    fontSize: 13.5,
    lineHeight: 22,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    // Two-up: half the row minus the 12px gutter.
    width: '48%',
    flexGrow: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: Spacing.two,
  },
  tileImage: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: 9,
  },
  tileTitle: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 13,
    marginTop: Spacing.two,
    marginHorizontal: 3,
  },
  tilePrice: {
    fontFamily: Fonts.sansSemibold,
    fontSize: 12.5,
    marginTop: 3,
    marginHorizontal: 3,
  },
});
