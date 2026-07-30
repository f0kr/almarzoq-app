import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useLocalSearchParams } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { CourseCard } from '@/components/course-card';
import { GradientAvatar } from '@/components/gradient-avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ErrorState, LoadingState } from '@/components/ui/states';
import { Gradients, Palette, Spacing } from '@/constants/theme';
import { useAsync } from '@/hooks/use-async';
import { useTheme } from '@/hooks/use-theme';
import { api } from '@/lib/api';

/** socialLinks are stored as "label|url" pairs. */
function parseLink(raw: string): { label: string; url: string; icon: keyof typeof Ionicons.glyphMap } {
  const [labelPart, urlPart] = raw.split('|');
  const url = urlPart ?? labelPart;
  const lower = url.toLowerCase();
  let icon: keyof typeof Ionicons.glyphMap = 'link';
  let label = labelPart || 'Website';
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

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen options={{ title: data.name }} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.cover}>
          {data.coverUrl ? (
            <Image source={{ uri: data.coverUrl }} style={styles.coverImage} contentFit="cover" />
          ) : (
            <LinearGradient
              colors={Gradients.cover}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.coverImage}
            />
          )}
        </View>

        <View style={styles.body}>
          <View style={styles.avatarWrap}>
            <GradientAvatar uri={data.profileUrl} size={88} radius={22} />
          </View>

          <View style={styles.badges}>
            <View style={[styles.badge, { backgroundColor: theme.tint }]}>
              <ThemedText type="small" style={styles.badgeText}>
                Teacher
              </ThemedText>
            </View>
            <View style={[styles.badge, { backgroundColor: theme.backgroundSelected }]}>
              <ThemedText type="small" style={{ color: theme.tint, fontWeight: '700' }}>
                {data.courseCount} {data.courseCount === 1 ? 'Course' : 'Courses'}
              </ThemedText>
            </View>
            <View style={[styles.badge, { backgroundColor: Palette.sagePale }]}>
              <ThemedText type="small" style={{ color: Palette.sageDeep, fontWeight: '700' }}>
                {data.studentCount} {data.studentCount === 1 ? 'Student' : 'Students'}
              </ThemedText>
            </View>
          </View>

          <ThemedText type="title" style={styles.name}>
            {data.name}
          </ThemedText>
          <ThemedText themeColor="textSecondary">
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
                    <Ionicons name={icon} size={16} color={theme.textSecondary} />
                    <ThemedText type="small" themeColor="textSecondary" style={{ fontWeight: '600' }}>
                      {label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          )}

          {data.bio && (
            <View style={[styles.about, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
              <View style={styles.aboutHeader}>
                <Ionicons name="school-outline" size={16} color={theme.tint} />
                <ThemedText type="smallBold">About</ThemedText>
              </View>
              <ThemedText themeColor="textSecondary" style={styles.bio}>
                {data.bio}
              </ThemedText>
            </View>
          )}

          {data.courses.length > 0 && (
            <View style={styles.courses}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.coursesTitle}>
                COURSES
              </ThemedText>
              <View style={styles.courseList}>
                {data.courses.map((course) => (
                  <CourseCard
                    key={course.id}
                    id={course.id}
                    title={course.title}
                    imageUrl={course.imageUrl}
                    category={course.category}
                    masters={course.masters}
                    price={course.price}
                    chaptersLength={course.chaptersLength}
                  />
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: Spacing.six,
  },
  cover: {
    width: '100%',
    height: 140,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  body: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  avatarWrap: {
    width: 96,
    height: 96,
    borderRadius: 24,
    borderWidth: 4,
    borderColor: Palette.cream,
    overflow: 'hidden',
    marginTop: -48,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  badge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    color: Palette.cream,
    fontWeight: '700',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  name: {
    fontSize: 30,
    lineHeight: 36,
    marginTop: Spacing.one,
  },
  social: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: Spacing.two,
  },
  socialPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pressed: {
    opacity: 0.85,
  },
  about: {
    marginTop: Spacing.three,
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  bio: {
    lineHeight: 22,
  },
  courses: {
    marginTop: Spacing.four,
    gap: Spacing.three,
  },
  coursesTitle: {
    letterSpacing: 1.5,
    fontSize: 12,
  },
  courseList: {
    gap: Spacing.four,
  },
});
