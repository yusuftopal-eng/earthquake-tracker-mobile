import '@/global.css';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const palette = Colors[scheme];
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: 2 } } }));

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      background: palette.background,
      card: palette.card,
      primary: palette.accent,
      text: palette.text,
      border: palette.border,
    },
  };

  return (
    <QueryClientProvider client={client}>
      <ThemeProvider value={theme}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="quake/[id]" options={{ title: 'Deprem', headerBackTitle: 'Geri' }} />
        </Stack>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
