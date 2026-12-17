import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/screen-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Env } from '@/constants/env';
import { SOCIAL, TEAM_LINKS } from '@/constants/links';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';

type Member = {
  name: string;
  role: string;
  /** Served by the web app from its public/team folder. */
  photo: string;
  links: { icon: keyof typeof Ionicons.glyphMap; url: string }[];
};

/** The web's About Us page, in both languages, as a native screen. */
export default function AboutScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const team: Member[] = [
    {
      name: t.about.hasaninName,
      role: t.about.roleFounder,
      photo: `${Env.apiUrl}/team/hasanin.jpg`,
      links: [
        { icon: 'logo-instagram', url: TEAM_LINKS.hasaninInstagram },
        { icon: 'logo-facebook', url: TEAM_LINKS.hasaninFacebook },
      ],
    },
    {
      name: t.about.maryName,
      role: t.about.roleRegistration,
      photo: `${Env.apiUrl}/team/mary-profile.jpg`,
      links: [],
    },
    {
      name: 'FiqrTech',
      role: t.about.roleDev,
      photo: `${Env.apiUrl}/team/fiqrtech-w&b.png`,
      links: [{ icon: 'logo-instagram', url: TEAM_LINKS.dev }],
    },
  ];

  const socials: { icon: keyof typeof Ionicons.glyphMap; url: string; label: string }[] = [
    { icon: 'logo-instagram', url: SOCIAL.instagram, label: 'Instagram' },
    { icon: 'logo-tiktok', url: SOCIAL.tiktok, label: 'TikTok' },
    { icon: 'logo-facebook', url: SOCIAL.facebook, label: 'Facebook' },
    { icon: 'logo-youtube', url: SOCIAL.youtube, label: 'YouTube' },
  ];

  return (
    <ThemedView style={styles.container}>
      <ScreenHeader title={t.profile.aboutUs} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <ThemedText type="title">
          {t.about.headingA}
          <ThemedText type="title" style={[styles.accent, { color: theme.tint }]}>
            {t.about.headingAccent}
          </ThemedText>
          {t.about.headingB}
        </ThemedText>

        {[t.about.p1, t.about.p2, t.about.p3].map((p) => (
          <ThemedText key={p} themeColor="textSecondary" style={styles.paragraph}>
            {p}
          </ThemedText>
        ))}

        <ThemedText type="sectionTitle" style={styles.section}>
          {t.about.team}
        </ThemedText>
        <View style={styles.team}>
          {team.map((m) => (
            <View
              key={m.name}
              style={[
                styles.member,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <Image
                source={{ uri: m.photo }}
                style={[styles.photo, { backgroundColor: theme.backgroundSelected }]}
                contentFit="cover"
                transition={150}
                accessibilityIgnoresInvertColors
              />
              <View style={styles.memberText}>
                <ThemedText style={styles.memberName}>{m.name}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {m.role}
                </ThemedText>
              </View>
              {m.links.map((link) => (
                <Pressable
                  key={link.url}
                  onPress={() => Linking.openURL(link.url)}
                  accessibilityRole="link"
                  hitSlop={6}
                  style={[styles.iconBtn, { borderColor: theme.border }]}>
                  <Ionicons name={link.icon} size={16} color={theme.tint} />
                </Pressable>
              ))}
            </View>
          ))}
        </View>

        <ThemedText type="sectionTitle" style={styles.section}>
          {t.about.followUs}
        </ThemedText>
        <View style={styles.socials}>
          {socials.map((s) => (
            <Pressable
              key={s.url}
              onPress={() => Linking.openURL(s.url)}
              accessibilityRole="link"
              accessibilityLabel={s.label}
              style={({ pressed }) => [
                styles.social,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                pressed && { opacity: 0.85 },
              ]}>
              <Ionicons name={s.icon} size={20} color={theme.tint} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, gap: Spacing.three },
  accent: { fontFamily: Fonts.displayItalic },
  paragraph: { fontSize: 14, lineHeight: 23 },
  section: { marginTop: Spacing.two },
  team: { gap: 10 },
  member: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: Radius.tile,
    borderWidth: 1,
    padding: 12,
  },
  photo: { width: 52, height: 52, borderRadius: Radius.chip },
  memberText: { flex: 1, minWidth: 0, gap: 2 },
  memberName: { fontFamily: Fonts.sansSemibold, fontSize: 14 },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.chip,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socials: { flexDirection: 'row', gap: 10 },
  social: {
    width: 48,
    height: 48,
    borderRadius: Radius.chip,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
