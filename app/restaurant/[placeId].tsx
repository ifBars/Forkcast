import { GeoapifyClient } from "@/lib/geoapify/GeoapifyClient";
import { SettingsStore } from "@/lib/settings/SettingsStore";
import type { PlaceDetails } from "@/types/geoapify";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Platform, ScrollView, StyleSheet, View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Chip,
  IconButton,
  List,
  Surface,
  Text,
  useTheme,
} from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const DAY_DISPLAY_ORDER = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function buildAddress(details: PlaceDetails | undefined): string | undefined {
  if (!details) return undefined;
  const { address, name } = details;
  if (address.formatted) return address.formatted;

  const candidates: Array<string | undefined> = [
    address.line1 && address.line1 !== name ? address.line1 : undefined,
    address.line2,
    [address.houseNumber, address.street].filter(Boolean).join(" ") || undefined,
    [address.city, address.state].filter(Boolean).join(", ") || undefined,
    address.postcode,
    address.country,
  ];

  const seen = new Set<string>();
  const ordered = candidates
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part && part.length > 0))
    .filter((part) => {
      if (seen.has(part)) return false;
      seen.add(part);
      return true;
    });

  return ordered.length ? ordered.join(", ") : undefined;
}

function collectDisplayTags(details: PlaceDetails | undefined): string[] {
  if (!details) return [];
  const tags = new Set<string>();
  details.categoryLabels.forEach((label) => {
    if (label) tags.add(label);
  });
  details.cuisines.forEach((cuisine) => {
    if (cuisine) tags.add(cuisine);
  });
  return Array.from(tags).slice(0, 8);
}

function sanitizePhone(phone?: string): string | undefined {
  if (!phone) return undefined;
  const cleaned = phone.replace(/[^0-9+]/g, "");
  return cleaned.length ? cleaned : undefined;
}

export default function RestaurantDetails() {
  const { placeId } = useLocalSearchParams<{ placeId: string }>();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const settingsStore = new SettingsStore();
  const [details, setDetails] = useState<PlaceDetails | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [hapticEnabled, setHapticEnabled] = useState(true);

  useEffect(() => {
    settingsStore.getSettings().then((s) => setHapticEnabled(s.hapticFeedback));
  }, []);

  useEffect(() => {
    if (!placeId) return;
    let isMounted = true;
    setError(undefined);
    setDetails(undefined);
    const client = new GeoapifyClient();
    client
      .getPlaceDetails(String(placeId))
      .then((result) => {
        if (isMounted) setDetails(result);
      })
      .catch((e) => {
        if (!isMounted) return;
        setError(e?.message ?? "Failed to load details");
      });

    return () => {
      isMounted = false;
    };
  }, [placeId]);

  const handleBack = async () => {
    if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.back();
  };

  const handleDirections = async () => {
    if (!details) return;
    if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const { latitude, longitude } = details.coordinates;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    const label = details.name || "Restaurant";
    const url = Platform.select({
      ios: `maps:0,0?q=${latitude},${longitude}`,
      android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${encodeURIComponent(label)})`,
    });
    if (url) Linking.openURL(url);
  };

  const handleWebsite = async () => {
    if (!details?.contact.website) return;
    if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { website } = details.contact;
    if (!website) return;
    const normalized = website.startsWith("http") ? website : `https://${website}`;
    Linking.openURL(normalized);
  };

  const handlePhone = async () => {
    const phone = sanitizePhone(details?.contact.phone);
    if (!phone) return;
    if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Linking.openURL(`tel:${phone}`);
  };

  const handleEmail = async () => {
    const email = details?.contact.email;
    if (!email) return;
    if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`mailto:${email}`);
  };

  if (!details && !error) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" />
          <Text variant="bodyMedium" style={{ marginTop: 16, opacity: 0.6 }}>
            Loading restaurant details...
          </Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
        <View style={styles.header}>
          <IconButton icon="arrow-left" size={24} onPress={handleBack} />
          <Text variant="titleLarge" style={{ fontWeight: "bold", flex: 1 }}>
            Error
          </Text>
        </View>
        <View style={styles.centerContent}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>😕</Text>
          <Text variant="titleMedium" style={{ color: theme.colors.error, marginBottom: 8 }}>
            Couldn't Load Details
          </Text>
          <Text variant="bodyMedium" style={{ opacity: 0.7, textAlign: "center", marginBottom: 16 }}>
            {error}
          </Text>
          <Button mode="outlined" onPress={handleBack}>
            Go Back
          </Button>
        </View>
      </View>
    );
  }

  const fullAddress = buildAddress(details);
  const categoryTags = collectDisplayTags(details);
  const today = DAY_DISPLAY_ORDER[new Date().getDay()];
  const hasContact = Boolean(details?.contact.phone || details?.contact.email);
  const openingHours = details?.openingHours?.byDay ?? {};
  const hasAnyHours = Object.values(openingHours).some((value) => value && value !== "Closed");
  const canNavigate = Boolean(
    details &&
      Number.isFinite(details.coordinates.latitude) &&
      Number.isFinite(details.coordinates.longitude)
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" size={24} onPress={handleBack} />
        <Text variant="titleLarge" style={{ fontWeight: "bold", flex: 1 }} numberOfLines={1}>
          {details?.name ?? "Restaurant"}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Surface style={[styles.heroSection, { backgroundColor: theme.colors.primaryContainer }]} elevation={2}>
          <View style={styles.heroHeader}>
            <View style={{ flex: 1 }}>
              <Text
                variant="headlineMedium"
                style={{ fontWeight: "bold", color: theme.colors.onPrimaryContainer }}
              >
                {details?.name ?? "Restaurant"}
              </Text>
              {details?.rating !== undefined && details.rating > 0 && (
                <View style={styles.ratingRow}>
                  <Text
                    variant="titleMedium"
                    style={{ color: theme.colors.onPrimaryContainer, fontWeight: "bold" }}
                  >
                    ★ {details.rating.toFixed(1)}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {details?.openingHours?.openNow !== undefined && (
            <Chip
              icon={details.openingHours.openNow ? "clock-check" : "clock-remove"}
              mode="flat"
              style={[
                styles.statusChip,
                {
                  backgroundColor: details.openingHours.openNow
                    ? theme.colors.secondaryContainer
                    : theme.colors.errorContainer,
                },
              ]}
              textStyle={{
                color: details.openingHours.openNow
                  ? theme.colors.onSecondaryContainer
                  : theme.colors.onErrorContainer,
                fontWeight: "bold",
              }}
            >
              {details.openingHours.openNow ? "Open now" : "Closed"}
            </Chip>
          )}
        </Surface>

        {categoryTags.length > 0 && (
          <Surface style={styles.section} elevation={1}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              🏷️ Categories
            </Text>
            <View style={styles.categoryRow}>
              {categoryTags.map((cat) => (
                <Chip key={cat} mode="outlined" style={styles.categoryChip}>
                  {cat}
                </Chip>
              ))}
            </View>
          </Surface>
        )}

        {fullAddress && (
          <Surface style={styles.section} elevation={1}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              📍 Location
            </Text>
            <Text variant="bodyLarge" style={{ marginTop: 8, marginBottom: 12 }}>
              {fullAddress}
            </Text>
            {canNavigate && (
              <Button mode="contained-tonal" onPress={handleDirections} icon="directions">
                Get Directions
              </Button>
            )}
          </Surface>
        )}

        {hasContact && (
          <Surface style={styles.section} elevation={1}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              📞 Contact
            </Text>
            <View style={{ gap: 8 }}>
              {details?.contact.phone && (
                <Button mode="contained-tonal" onPress={handlePhone} icon="phone">
                  {details.contact.phone}
                </Button>
              )}
              {details?.contact.email && (
                <Button mode="outlined" onPress={handleEmail} icon="email">
                  {details.contact.email}
                </Button>
              )}
            </View>
          </Surface>
        )}

        {details?.contact.website && (
          <Surface style={styles.section} elevation={1}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              🌐 Website
            </Text>
            <Button mode="outlined" onPress={handleWebsite} icon="open-in-new" style={{ marginTop: 8 }}>
              Visit Website
            </Button>
          </Surface>
        )}

        {(hasAnyHours || details?.openingHours?.raw) && (
          <Surface style={styles.section} elevation={1}>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              🕒 Opening Hours
            </Text>
            <View style={{ marginTop: 8, gap: 4 }}>
              {DAY_DISPLAY_ORDER.map((day) => {
                const hours = openingHours[day] ?? "Closed";
                const isToday = day === today;
                return (
                  <View
                    key={day}
                    style={[
                      styles.hoursRow,
                      isToday && {
                        backgroundColor: theme.colors.primaryContainer,
                        marginHorizontal: -8,
                        paddingHorizontal: 12,
                        borderRadius: 8,
                      },
                    ]}
                  >
                    <Text
                      variant="bodyMedium"
                      style={[
                        styles.dayText,
                        isToday && {
                          fontWeight: "bold",
                          color: theme.colors.primary,
                        },
                      ]}
                    >
                      {day}
                    </Text>
                    <Text
                      variant="bodyMedium"
                      style={[
                        styles.timeText,
                        isToday && {
                          fontWeight: "600",
                          color: theme.colors.primary,
                          opacity: 1,
                        },
                      ]}
                    >
                      {hours}
                    </Text>
                  </View>
                );
              })}
            </View>
          </Surface>
        )}

        <Surface style={styles.section} elevation={1}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            ℹ️ Information
          </Text>
          <List.Item
            title="Data provided by Geoapify"
            description="Restaurant details may not be complete"
            left={(props) => <List.Icon {...props} icon="information" />}
          />
        </Surface>
      </ScrollView>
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
    padding: 24,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  heroSection: {
    padding: 20,
    borderRadius: 16,
    gap: 12,
  },
  heroHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  statusChip: {
    alignSelf: "flex-start",
  },
  section: {
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  sectionTitle: {
    fontWeight: "600",
    marginBottom: 8,
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  categoryChip: {
    height: 32,
  },
  hoursRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  dayText: {
    fontWeight: "500",
    flex: 1,
  },
  timeText: {
    opacity: 0.7,
    textAlign: "right",
  },
});
