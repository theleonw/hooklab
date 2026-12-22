import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, useColorScheme, View } from 'react-native';

import { I18nProvider, useI18n } from '@/i18n';
import { IdeasProvider } from '@/state/ideas';
import { SessionProvider, useSession } from '@/state/session';
import { UsageProvider } from '@/state/usage';
import { useColors } from '@/theme';

export default function RootLayout() {
  return (
    <I18nProvider>
      <SessionProvider>
        <Navigation />
      </SessionProvider>
    </I18nProvider>
  );
}

function Navigation() {
  const colors = useColors();
  const isDark = useColorScheme() === 'dark';
  const { t } = useI18n();
  const { user, isLoading } = useSession();
  const [fontsLoaded, fontError] = useFonts({ BricolageGrotesque_700Bold });

  if (isLoading || (!fontsLoaded && !fontError)) {
    return (
      <View style={{ backgroundColor: colors.background, flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator accessibilityLabel={t('loading')} color={colors.accent} />
      </View>
    );
  }

  const base = isDark ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      background: colors.background,
      border: colors.line,
      card: colors.surface,
      primary: colors.accent,
      text: colors.text,
    },
  };

  return (
    <ThemeProvider value={theme}>
      <StatusBar style="auto" />
      <IdeasProvider key={user?.id ?? 'signed-out'}>
        <UsageProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Protected guard={user !== null}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="idea/[id]" options={{ headerShown: true, headerBackTitle: t('back') }} />
            </Stack.Protected>
            <Stack.Protected guard={user === null}>
              <Stack.Screen name="sign-in" />
            </Stack.Protected>
          </Stack>
        </UsageProvider>
      </IdeasProvider>
    </ThemeProvider>
  );
}
