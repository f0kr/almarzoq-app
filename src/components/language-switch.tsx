import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { locale, localeNames, locales, setLocale, type Locale } from '@/lib/i18n';

/**
 * English / العربية segmented control. Choosing the other language saves it
 * and restarts the app, since the layout direction flips with it.
 */
export function LanguageSwitch() {
  const theme = useTheme();
  const [pending, setPending] = useState<Locale | null>(null);

  const choose = (next: Locale) => {
    if (next === locale || pending) return;
    setPending(next);
    setLocale(next).catch(() => setPending(null));
  };

  return (
    <View
      style={[styles.segment, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}
      accessibilityRole="radiogroup">
      {locales.map((code) => {
        const active = code === locale;
        return (
          <Pressable
            key={code}
            onPress={() => choose(code)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLanguage={code}
            style={[styles.segmentItem, active && { backgroundColor: theme.tint }]}>
            {pending === code ? (
              <ActivityIndicator size="small" color={theme.tint} />
            ) : (
              <ThemedText style={[styles.segmentLabel, { color: active ? theme.onTint : theme.text }]}>
                {localeNames[code]}
              </ThemedText>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segment: {
    flexDirection: 'row',
    borderRadius: Radius.chip,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    borderRadius: Radius.chip,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
  },
  segmentLabel: { fontFamily: Fonts.sansSemibold, fontSize: 14 },
});
