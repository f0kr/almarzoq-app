import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { DirectionalIcon } from '@/components/ui/directional-icon';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';
import { openJournal } from '@/lib/open-journal';

/**
 * The web home page's "Art articles" path card, as the last item on Discover.
 * The Journal itself stays on the website; this opens it in a browser sheet.
 */
export function JournalCard() {
  const theme = useTheme();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';

  return (
    <Pressable
      onPress={() => openJournal(scheme)}
      accessibilityRole="link"
      accessibilityHint={t.journal.opensInBrowser}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.successSurface, borderColor: theme.border },
        pressed && styles.pressed,
      ]}>
      <View style={[styles.icon, { backgroundColor: theme.backgroundElement }]}>
        <Ionicons name="newspaper-outline" size={22} color={theme.success} />
      </View>
      <View style={styles.text}>
        <ThemedText style={[styles.eyebrow, { color: theme.success }]}>
          {t.journal.cardEyebrow}
        </ThemedText>
        <ThemedText type="sectionTitle">{t.journal.cardTitle}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {t.journal.cardBody}
        </ThemedText>
        <View style={styles.cta}>
          <ThemedText type="smallBold" style={{ color: theme.tint }}>
            {t.journal.cardCta}
          </ThemedText>
          <DirectionalIcon name="arrow-forward" size={14} color={theme.tint} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 14,
    borderRadius: Radius.card,
    borderWidth: 1,
    padding: Spacing.three,
    marginTop: Spacing.four,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: Radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, minWidth: 0, gap: 4 },
  eyebrow: { fontFamily: Fonts.sansSemibold, fontSize: 11, letterSpacing: 0.4 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  pressed: { opacity: 0.88 },
});
