import { SettingsStore } from "@/lib/settings/SettingsStore";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Chip, useTheme } from "react-native-paper";

export type ChipOption = { key: string; label: string };

type Props = {
  options: ChipOption[];
  selected: string[];
  onToggle: (key: string) => void;
  single?: boolean;
};

export function PreferenceChips({ options, selected, onToggle, single }: Props) {
  const theme = useTheme();
  const settingsStore = new SettingsStore();
  const [hapticEnabled, setHapticEnabled] = useState(true);
  
  const loadSettings = async () => {
    const s = await settingsStore.getSettings();
    setHapticEnabled(s.hapticFeedback);
  };

  useEffect(() => {
    loadSettings();
    
    // Check for settings changes periodically when component is visible
    const interval = setInterval(loadSettings, 500);
    return () => clearInterval(interval);
  }, []);

  const handleToggle = async (key: string) => {
    const wasSelected = selected.includes(key);
    if (hapticEnabled) {
      // Light haptic for selection, medium for deselection
      await Haptics.impactAsync(
        wasSelected ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
      );
    }
    onToggle(key);
  };
  
  return (
    <View style={styles.container}>
      {options.map((opt) => {
        const isActive = selected.includes(opt.key);
        return (
          <Chip
            key={opt.key}
            selected={isActive}
            onPress={() => handleToggle(opt.key)}
            mode={isActive ? "flat" : "outlined"}
            style={[
              styles.chip,
              isActive && {
                backgroundColor: theme.colors.primaryContainer,
              },
            ]}
            textStyle={
              isActive && {
                color: theme.colors.onPrimaryContainer,
                fontWeight: "bold",
              }
            }
            showSelectedCheck={false}
          >
            {opt.label}
          </Chip>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    marginVertical: 2,
  },
});


