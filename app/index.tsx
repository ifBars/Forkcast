import { DistanceSelector } from "@/components/DistanceSelector";
import { PreferenceChips } from "@/components/PreferenceChips";
import { SettingsModal } from "@/components/SettingsModal";
import { PreferenceStore } from "@/lib/preferences/PreferenceStore";
import { SettingsStore } from "@/lib/settings/SettingsStore";
import type { Cuisine, DineMode, Preferences } from "@/types/preferences";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Button, IconButton, Surface, Text, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Index() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const prefStore = new PreferenceStore();
  const settingsStore = new SettingsStore();
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [dineMode, setDineMode] = useState<DineMode>("quick");
  const [distanceKm, setDistanceKm] = useState<number>(5);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [hapticEnabled, setHapticEnabled] = useState(true);

  const loadSettings = async () => {
    const s = await settingsStore.getSettings();
    // defaultDistance is always stored in km, convert to miles if needed
    const displayDistance = s.distanceUnit === "miles"
      ? Math.round(s.defaultDistance / 1.60934)  // Convert km to miles
      : s.defaultDistance;
    setDistanceKm(displayDistance);
    setHapticEnabled(s.hapticFeedback);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSettingsDismiss = () => {
    setSettingsVisible(false);
    loadSettings(); // Reload settings when modal closes
  };

  const toggleCuisine = (c: Cuisine) => {
    setCuisines((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
  };

  const handleSettingsPress = async () => {
    if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSettingsVisible(true);
  };

  const onFind = async () => {
    if (hapticEnabled) await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Convert to km if user has miles selected
    const settings = await settingsStore.getSettings();
    const distanceInKm = settings.distanceUnit === "miles" 
      ? distanceKm * 1.60934  // Convert miles to km
      : distanceKm;
    
    const prefs: Preferences = {
      cuisines: cuisines,
      dineMode,
      distanceKm: distanceInKm,
      openNow: false, // Always false since we removed the toggle
    };
    await prefStore.setLastPreferences(prefs);
    router.push("/results");
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.titleRow}>
          <View>
            <Text variant="headlineLarge" style={{ fontWeight: "bold" }}>
              🍴 Dinner Decider
            </Text>
            <Text variant="bodyMedium" style={{ opacity: 0.6, marginTop: 4 }}>
              What are you craving tonight?
            </Text>
          </View>
          <IconButton
            icon="cog"
            mode="contained-tonal"
            size={24}
            onPress={handleSettingsPress}
          />
        </View>

        <Surface style={[styles.heroCard, { backgroundColor: theme.colors.primaryContainer }]} elevation={0}>
          <Text variant="titleMedium" style={{ color: theme.colors.onPrimaryContainer, fontWeight: "bold" }}>
            Let's find the perfect spot
          </Text>
          <Text variant="bodyMedium" style={{ color: theme.colors.onPrimaryContainer, opacity: 0.8, marginTop: 4 }}>
            Answer a few quick questions
          </Text>
        </Surface>

        <Surface style={styles.section} elevation={1}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            🍽️ Dine Mode
          </Text>
          <PreferenceChips
            options={[
              { key: "quick", label: "⚡ Quick Bite" },
              { key: "sit_down", label: "🪑 Sit-down" },
            ]}
            selected={[dineMode]}
            onToggle={(key) => setDineMode(key as DineMode)}
            single
          />
        </Surface>

        <Surface style={styles.section} elevation={1}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            🌮 Cuisines
          </Text>
          <PreferenceChips
            options={[
              { key: "italian", label: "🇮🇹 Italian" },
              { key: "mexican", label: "🇲🇽 Mexican" },
              { key: "chinese", label: "🇨🇳 Chinese" },
              { key: "japanese", label: "🇯🇵 Japanese" },
              { key: "indian", label: "🇮🇳 Indian" },
              { key: "thai", label: "🇹🇭 Thai" },
              { key: "mediterranean", label: "🫒 Mediterranean" },
              { key: "pizza", label: "🍕 Pizza" },
              { key: "burgers", label: "🍔 Burgers" },
              { key: "seafood", label: "🦞 Seafood" },
              { key: "dessert", label: "🍰 Dessert" },
              { key: "coffee", label: "☕ Coffee" },
              { key: "vegan", label: "🌱 Vegan" },
              { key: "vegetarian", label: "🥗 Vegetarian" },
              { key: "bbq", label: "🔥 BBQ" },
            ]}
            selected={cuisines}
            onToggle={(key) => toggleCuisine(key as Cuisine)}
          />
        </Surface>

        <Surface style={styles.section} elevation={1}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            📍 Distance
          </Text>
          <DistanceSelector value={distanceKm} onChange={setDistanceKm} />
        </Surface>

        <Button
          mode="contained"
          onPress={onFind}
          icon="map-search"
          textColor="#ffffff"
          style={styles.findButton}
          contentStyle={styles.findButtonContent}
          labelStyle={styles.findButtonLabel}
        >
          Find Restaurants
        </Button>
      </ScrollView>

      <SettingsModal visible={settingsVisible} onDismiss={handleSettingsDismiss} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  heroCard: {
    padding: 20,
    borderRadius: 16,
  },
  section: {
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  sectionTitle: {
    fontWeight: "600",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  findButton: {
    marginTop: 8,
    marginBottom: 16,
    borderRadius: 12,
  },
  findButtonContent: {
    paddingVertical: 8,
  },
  findButtonLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#ffffff",
  },
});
