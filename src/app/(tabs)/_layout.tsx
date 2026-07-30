import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View, type ColorValue } from 'react-native';

import { Fonts, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/**
 * The handoff's tab bar: a white (card-surface) strip over the cream page,
 * with a clay label + icon on the active tab. On Android the active icon also
 * gets a clay-tint pill behind it, Material-style; iOS keeps the bare icon.
 */
export default function TabsLayout() {
  const theme = useTheme();
  const showPill = Platform.OS === 'android';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.tint,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.backgroundElement,
          borderTopColor: theme.border,
          height: Platform.select({ ios: 84, default: 68 }),
          paddingTop: 9,
        },
        tabBarLabelStyle: {
          fontFamily: Fonts.sansSemibold,
          fontSize: 10.5,
        },
        tabBarIcon: undefined,
      }}>
      <Tabs.Screen
        name="masters"
        options={{
          title: 'Masters',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="people-outline" color={color} active={focused && showPill} />
          ),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="compass-outline" color={color} active={focused && showPill} />
          ),
        }}
      />
      <Tabs.Screen
        name="learning"
        options={{
          title: 'My Learning',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name="book-outline" color={color} active={focused && showPill} />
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
