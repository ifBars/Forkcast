import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { RestaurantCard } from "@/components/RestaurantCard";
import { SpinTheFork } from "@/components/SpinTheFork";
import { useDeviceLocation } from "@/hooks/useDeviceLocation";
import { useNearbyRestaurants } from "@/hooks/useNearbyRestaurants";
import { HistoryStore } from "@/lib/history/HistoryStore";
import { PreferenceStore } from "@/lib/preferences/PreferenceStore";
import { SettingsStore } from "@/lib/settings/SettingsStore";
import type { Preferences } from "@/types/preferences";
import type { DistanceUnit } from "@/types/settings";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { ActivityIndicator, IconButton, Surface, Text, useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Results() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const prefStore = new PreferenceStore();
  const historyStore = new HistoryStore();
  const settingsStore = new SettingsStore();
  const [preferences, setPreferences] = useState<Preferences | undefined>();
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>("km");
  const [hapticEnabled, setHapticEnabled] = useState(true);
  const { location, error: locError, loading } = useDeviceLocation();

  useEffect(() => {
    settingsStore.getSettings().then((s) => {
      setDistanceUnit(s.distanceUnit);
      setHapticEnabled(s.hapticFeedback);
    });
  }, []);

  useEffect(() => {
    prefStore.getLastPreferences().then(setPreferences);
  }, []);

  const { data, isLoading, error, refetch } = useNearbyRestaurants(preferences, location);

  const onPick = async (item: any | undefined) => {
    if (!item) return;
    await historyStore.addPick({
      timestamp: Date.now(),
      placeId: item.id,
      name: item.name,
      origin: "spin",
    });
    router.push({ pathname: "/restaurant/[placeId]", params: { placeId: item.id } });
  };

  const goDetails = async (id: string) => {
    if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/restaurant/[placeId]", params: { placeId: id } });
  };

  const handleRefresh = async () => {
    if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    refetch();
  };

  const handleBack = async () => {
    if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  if (loading || isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" />
          <Text variant="bodyLarge" style={{ marginTop: 16, opacity: 0.6 }}>
            Searching nearby...
          </Text>
        </View>
      </View>
    );
  }

  if (locError) return <ErrorState error={locError} />;
  if (error) return <ErrorState error={(error as any)?.message} />;

  const items = data ?? [];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" size={24} onPress={handleBack} />
        <View style={{ flex: 1 }}>
          <Text variant="headlineSmall" style={{ fontWeight: "bold" }}>
            {items.length} Restaurants
          </Text>
          <Text variant="bodySmall" style={{ opacity: 0.6 }}>
            Nearby recommendations
          </Text>
        </View>
        <IconButton icon="refresh" size={24} onPress={handleRefresh} />
      </View>

      {items.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => (
            <RestaurantCard
              name={item.name}
              categories={item.categories}
              distanceMeters={item.distanceMeters}
              openNow={item.openNow}
              rating={item.rating}
              onPress={() => goDetails(item.id)}
              distanceUnit={distanceUnit}
            />
          )}
          ListFooterComponent={
            <Surface style={styles.spinSection} elevation={0}>
              <Text variant="titleMedium" style={{ textAlign: "center", marginBottom: 8 }}>
                Can't decide?
              </Text>
              <SpinTheFork items={items} onComplete={onPick} />
            </Surface>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 16,
  },
  spinSection: {
    marginTop: 24,
    marginBottom: 24,
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
  },
});


