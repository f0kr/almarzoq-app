// Import the per-weight subpaths, NOT the package roots. The barrel entry
// re-exports every weight, and since each is a `require()` of a .ttf the
// bundler can't tree-shake them — importing it ships every font file instead
// of the handful actually used here.
import { Alexandria_400Regular } from '@expo-google-fonts/alexandria/400Regular';
import { Alexandria_500Medium } from '@expo-google-fonts/alexandria/500Medium';
import { Alexandria_600SemiBold } from '@expo-google-fonts/alexandria/600SemiBold';
import { Alexandria_700Bold } from '@expo-google-fonts/alexandria/700Bold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { PlayfairDisplay_600SemiBold } from '@expo-google-fonts/playfair-display/600SemiBold';
import { PlayfairDisplay_600SemiBold_Italic } from '@expo-google-fonts/playfair-display/600SemiBold_Italic';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { useFonts } from 'expo-font';
import { Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Colors, Fonts } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { isArabic, locale } from '@/lib/i18n';
import { applyDirection, shouldFixDirection } from '@/lib/i18n/direction';
import { directionMismatch } from '@/lib/i18n/locale';
import { ConnectionStatus } from '@/components/connection-status';
import { queryClient } from '@/lib/query-client';
import { persistOptions } from '@/lib/query-persist';
import { SessionProvider, useSession } from '@/lib/session';

SplashScreen.preventAutoHideAsync();

/**
 * Only the active language's faces are loaded: Playfair + Inter for English,
 * Alexandria for Arabic (see Fonts in constants/theme.ts).
 */
const FONT_MAP: Record<string, number> = isArabic
  ? { Alexandria_400Regular, Alexandria_500Medium, Alexandria_600SemiBold, Alexandria_700Bold }
  : {
      PlayfairDisplay_600SemiBold,
      PlayfairDisplay_600SemiBold_Italic,
      Inter_400Regular,
      Inter_500Medium,
      Inter_600SemiBold,
      Inter_700Bold,
    };

/**
 * React Navigation's own themes are stock blue-on-white; the Atelier palette
 * has to be handed to it explicitly or every push animation and header
 * flashes the wrong background.
 */
const navigationTheme = (scheme: 'light' | 'dark'): Theme => {
  const c = Colors[scheme];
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
      bold: { fontFamily: Fonts.sansSemibold, fontWeight: '600' },
      heavy: { fontFamily: Fonts.sansBold, fontWeight: '700' },
    },
  };
};

export default function RootLayout() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? 'dark' : 'light';
  const [fontsLoaded] = useFonts(FONT_MAP);

  // The native layout direction must match the language. It can drift on
  // first launch (an Arabic phone with no saved choice yet) or after the OS
  // language changes; fixing it takes one reload, done behind the splash.
  const [directionReady] = useState(() => !shouldFixDirection(directionMismatch()));
  useEffect(() => {
    if (!directionReady) applyDirection(locale);
  }, [directionReady]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
        <SessionProvider>
          <ThemeProvider value={navigationTheme(theme)}>
            <RootNavigator ready={fontsLoaded && directionReady} />
            {fontsLoaded && directionReady && <ConnectionStatus />}
            <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
          </ThemeProvider>
        </SessionProvider>
      </PersistQueryClientProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator({ ready: assetsReady }: { ready: boolean }) {
  const { isSignedIn, isLoading } = useSession();

  // Hold the splash until the stored session, the fonts and the layout
  // direction are all settled: signed-in users shouldn't flash the welcome
  // screen, and nothing should paint in a fallback face or the wrong direction.
  const ready = !isLoading && assetsReady;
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
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="change-password" />
        <Stack.Screen name="about" />
        <Stack.Screen name="delete-account" />
      </Stack.Protected>

      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
