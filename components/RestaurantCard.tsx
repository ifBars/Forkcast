import type { DistanceUnit } from "@/types/settings";
import { StyleSheet, View } from "react-native";
import { Card, Chip, Text, useTheme } from "react-native-paper";

type Props = {
  name: string;
  categories: string[];
  distanceMeters?: number;
  openNow?: boolean;
  rating?: number;
  onPress?: () => void;
  distanceUnit?: DistanceUnit;
};

export function RestaurantCard({ name, categories, distanceMeters, openNow, rating, onPress, distanceUnit = "km" }: Props) {
  const theme = useTheme();
  
  const formatDistance = (meters: number) => {
    if (distanceUnit === "miles") {
      const miles = meters / 1609.34;
      return miles.toFixed(1) + " mi";
    }
    const km = meters / 1000;
    return km.toFixed(1) + " km";
  };
  
  const distance = typeof distanceMeters === "number" ? formatDistance(distanceMeters) : undefined;
  
  // Clean up category names and capitalize first letter
  // Filter out redundant categories like "building", "catering", generic terms
  const redundantCategories = ["building", "catering"];
  
  const cleanCategories = categories
    .map((c) => {
      const cleaned = c.split(".").pop()?.replace(/_/g, " ");
      if (!cleaned) return null;
      const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
      // Filter out redundant categories
      if (redundantCategories.includes(capitalized.toLowerCase())) return null;
      return capitalized;
    })
    .filter(Boolean)
    .slice(0, 3);

  return (
    <Card mode="elevated" onPress={onPress} style={styles.card}>
      <Card.Content style={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={styles.title} numberOfLines={1}>
              {name}
            </Text>
            {cleanCategories.length > 0 && (
              <Text variant="bodySmall" style={styles.categoryText} numberOfLines={1}>
                {cleanCategories.join(" • ")}
              </Text>
            )}
          </View>
          {rating !== undefined && rating > 0 && (
            <View style={styles.ratingBadge}>
              <Text variant="labelMedium" style={styles.ratingText}>
                ★ {rating.toFixed(1)}
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.metaRow}>
          {distance && (
            <Chip
              icon="map-marker"
              compact
              mode="outlined"
              style={styles.metaChip}
              textStyle={styles.metaChipText}
            >
              {distance}
            </Chip>
          )}
          {openNow !== undefined && (
            <Chip
              icon={openNow ? "clock-check" : "clock-remove"}
              compact
              mode="flat"
              style={[
                styles.statusChip,
                { backgroundColor: openNow ? theme.colors.secondaryContainer : theme.colors.errorContainer },
              ]}
              textStyle={{ 
                color: openNow ? theme.colors.onSecondaryContainer : theme.colors.onErrorContainer,
                fontWeight: "600",
              }}
            >
              {openNow ? "Open" : "Closed"}
            </Chip>
          )}
        </View>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
  },
  content: {
    paddingVertical: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 8,
  },
  title: {
    fontWeight: "bold",
    marginBottom: 2,
  },
  categoryText: {
    opacity: 0.7,
    marginTop: 2,
  },
  ratingBadge: {
    backgroundColor: "#FFA000",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  metaChip: {
    borderRadius: 16,
  },
  metaChipContent: {
    height: 28,
    alignItems: "center",
    paddingVertical: 0,
  },
  metaChipText: {
    fontSize: 13,
    lineHeight: 18,
  },
  statusChip: {
    height: 28,
  },
});


