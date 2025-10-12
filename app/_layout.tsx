import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useMemo } from "react";
import { useColorScheme } from "react-native";
import { MD3DarkTheme, MD3LightTheme, PaperProvider } from "react-native-paper";

const queryClient = new QueryClient();

const customLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: "#FF6B35",
    primaryContainer: "#FFE5DC",
    secondary: "#4ECDC4",
    secondaryContainer: "#C7F9F5",
    tertiary: "#FFA07A",
    surface: "#FFFFFF",
    surfaceVariant: "#F5F5F5",
    background: "#FAFAFA",
    error: "#DC2626",
  },
};

const customDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: "#FF8A65",
    primaryContainer: "#5D2A1A",
    secondary: "#4ECDC4",
    secondaryContainer: "#1A4E49",
    tertiary: "#FFA07A",
    surface: "#1E1E1E",
    surfaceVariant: "#2A2A2A",
    background: "#121212",
    error: "#EF4444",
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const paperTheme = useMemo(
    () => (colorScheme === "dark" ? customDarkTheme : customLightTheme),
    [colorScheme]
  );

  return (
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={paperTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="results" />
          <Stack.Screen name="restaurant/[placeId]" />
        </Stack>
      </PaperProvider>
    </QueryClientProvider>
  );
}
