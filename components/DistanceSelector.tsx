import { SettingsStore } from "@/lib/settings/SettingsStore";
import type { DistanceUnit } from "@/types/settings";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { IconButton, Surface, Text, useTheme } from "react-native-paper";

type Props = {
  value: number;
  onChange: (v: number) => void;
};

export function DistanceSelector({ value, onChange }: Props) {
  const theme = useTheme();
  const settingsStore = new SettingsStore();
  const [unit, setUnit] = useState<DistanceUnit>("km");
  const [hapticEnabled, setHapticEnabled] = useState(true);
  
  const loadSettings = async () => {
    const s = await settingsStore.getSettings();
    setUnit(s.distanceUnit);
    setHapticEnabled(s.hapticFeedback);
  };

  useEffect(() => {
    loadSettings();
    
    // Check for settings changes periodically when component is visible
    const interval = setInterval(loadSettings, 500);
    return () => clearInterval(interval);
  }, []);

  const dec = async () => {
    if (value > 1) {
      if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(Math.max(1, Math.round(value - 1)));
    }
  };
  
  const inc = async () => {
    if (value < 25) {
      if (hapticEnabled) await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(Math.min(25, Math.round(value + 1)));
    }
  };
  
  return (
    <View style={styles.container}>
      <IconButton
        icon="minus"
        mode="contained-tonal"
        onPress={dec}
        disabled={value <= 1}
        size={20}
      />
      <Surface style={[styles.valueContainer, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
        <Text variant="titleLarge" style={{ fontWeight: "bold" }}>
          {value}
        </Text>
        <Text variant="bodySmall" style={{ opacity: 0.6 }}>
          {unit === "miles" ? "mi" : "km"}
        </Text>
      </Surface>
      <IconButton
        icon="plus"
        mode="contained-tonal"
        onPress={inc}
        disabled={value >= 25}
        size={20}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  valueContainer: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
    minWidth: 100,
  },
});


