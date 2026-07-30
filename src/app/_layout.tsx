// Import the per-weight subpaths, NOT the package roots. The barrel entry
// re-exports every weight, and since each is a `require()` of a .ttf the
// bundler can't tree-shake them — importing it ships all 37 font files
// (~10MB) instead of the 6 actually used here.
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { PlayfairDisplay_600SemiBold } from '@expo-google-fonts/playfair-display/600SemiBold';
import { PlayfairDisplay_600SemiBold_Italic } from '@expo-google-fonts/playfair-display/600SemiBold_Italic';
import { useFonts } from 'expo-font';
import { Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SessionProvider, useSession } from '@/lib/session';

SplashScreen.preventAutoHideAsync();

/**
 * React Navigation's own themes are stock blue-on-white; the Atelier palette
 * has to be handed to it explicitly or every push animation and header
 * flashes the wrong background.
 */
const navigationTheme = (scheme: 'light' | 'dark'): Theme => {
  const c = Colors[scheme];
  const fontStyle = { fontFamily: Fonts.sansSemibold, fontWeight: '600' as const };
  return {
    dark: scheme === 'dark',
    colors: {
      primary: c.tint,
      background: c.background,
      card: c.backgroundElement,
      text: c.text,
      border: c.border,
      notification: c.tint,
    },
    fonts: {
      regular: { fontFamily: Fonts.sans, fontWeight: '400' },
      medium: { fontFamily: Fonts.sansMedium, fontWeight: '500' },
      bold: fontStyle,
      heavy: { fontFamily: Fonts.sansBold, fontWeight: '700' },
    },
  };
};

export default function RootLayout() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? 'dark' : 'light';

  const [fontsLoaded] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_600SemiBold_Italic,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SessionProvider>
        <ThemeProvider value={navigationTheme(theme)}>
          <RootNavigator fontsLoaded={fontsLoaded} />
          <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        </ThemeProvider>
      </SessionProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { isSignedIn, isLoading } = useSession();

  // Hold the splash until BOTH the stored session and the brand fonts are
  // ready: signed-in users shouldn't flash the welcome screen, and no screen
  // should paint in a fallback face and then reflow into Playfair.
  const ready = !isLoading && fontsLoaded;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="course/[id]" />
        <Stack.Screen name="player/[courseId]/[chapterId]" />
        <Stack.Screen name="master/[id]" />
        <Stack.Screen name="account" />
      </Stack.Protected>

      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
