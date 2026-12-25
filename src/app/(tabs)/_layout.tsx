import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Fonts, Radius, scaleFontStyle } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { t } from '@/lib/i18n';
import { openJournal } from '@/lib/open-journal';

// Open on Discover (the courses tab), even though Masters sits first in the bar.
export const unstable_settings = { initialRouteName: 'index' };

/**
 * The handoff's tab bar: a white (card-surface) strip over the cream page,
 * with a clay label + icon on the active tab. On Android the active icon also
 * gets a clay-tint pill behind it, Material-style; iOS keeps the bare icon.
 */
export default function TabsLayout() {
  const theme = useTheme();
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const showPill = Platform.OS === 'android';
  // Android draws edge to edge, so the bar must sit above the system
  // navigation (gesture bar or the home/back buttons), not under it.
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, Platform.OS === 'ios' ? 0 : 8);

  return (
    <Tabs
      initialRouteName="index"
      // Device back from any tab returns to Discover; on Discover it exits
      // (after the "tap again" confirmation in that screen).
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.tint,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.backgroundElement,
          borderTopColor: theme.border,
          height: 60 + bottom,
          paddingTop: 9,
          paddingBottom: bottom,
        },
        tabBarLabelStyle: scaleFontStyle({
          fontFamily: Fonts.sansSemibold,
          fontSize: 10.5,
        }),
        tabBarIcon: undefined,
      }}>
      <Tabs.Screen
        name="masters"
        options={{
          title: t.tabs.masters,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="people-outline" color={color} active={focused && showPill} />
          ),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: t.tabs.discover,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="compass-outline" color={color} active={focused && showPill} />
          ),
        }}
      />
      <Tabs.Screen
        name="learning"
        options={{
          title: t.tabs.learning,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="book-outline" color={color} active={focused && showPill} />
          ),
        }}
      />
      <Tabs.Screen
        name="journal"
        listeners={{
          // Opens the website over the current tab, which stays selected.
          tabPress: (event) => {
            event.preventDefault();
            openJournal(scheme);
          },
        }}
        options={{
          title: t.tabs.journal,
          tabBarAccessibilityLabel: `${t.tabs.journal}, ${t.journal.opensInBrowser}`,
          tabBarIcon: ({ color }) => (
            <TabIcon name="newspaper-outline" color={color} active={false} />
          ),
        }}
      />
    </Tabs>
  );
}

function TabIcon({
  name,
  color,
  active,
}: {
  name: keyof typeof Ionicons.glyphMap;
  color: ColorValue;
  active: boolean;
}) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.iconPill,
        active && { backgroundColor: theme.backgroundSelected },
      ]}>
      <Ionicons name={name} color={color} size={21} />
    </View>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 56,
    height: 29,
    borderRadius: Radius.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
