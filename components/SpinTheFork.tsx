import { SettingsStore } from "@/lib/settings/SettingsStore";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, Text } from "react-native-paper";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

type Props<T> = {
  items: T[];
  onComplete: (picked: T | undefined) => void;
};

export function SpinTheFork<T>({ items, onComplete }: Props<T>) {
  const rotation = useSharedValue(0);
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

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const spin = () => {
    const spins = 4 * 360;
    const target = spins + Math.floor(Math.random() * 360);
    rotation.value = withTiming(target, { duration: 1500, easing: Easing.out(Easing.cubic) }, () => {
      if (hapticEnabled) {
        runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Success);
      }
      const picked = items.length ? items[Math.floor(Math.random() * items.length)] : undefined;
      runOnJS(onComplete)(picked);
      rotation.value = 0;
    });
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.forkContainer, animatedStyle]}>
        <Text style={styles.forkEmoji}>🍴</Text>
      </Animated.View>
      <Button
        mode="contained"
        onPress={spin}
        icon="silverware-fork-knife"
        style={styles.button}
        contentStyle={styles.buttonContent}
      >
        Spin the Fork
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 16,
  },
  forkContainer: {
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  forkEmoji: {
    fontSize: 64,
  },
  button: {
    borderRadius: 12,
  },
  buttonContent: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
});


