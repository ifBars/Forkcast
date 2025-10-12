import * as Haptics from "expo-haptics";
import { useEffect, useMemo, useState } from "react";
import {
  Modal as NativeModal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  ActivityIndicator,
  Button,
  Divider,
  List,
  Switch,
  Text,
  useTheme,
} from "react-native-paper";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { SettingsStore } from "@/lib/settings/SettingsStore";
import type { AppSettings, DistanceUnit } from "@/types/settings";
import { DEFAULT_SETTINGS } from "@/types/settings";

const DISTANCE_MIN = 1;
const DISTANCE_MAX = 25;

type Props = {
  visible: boolean;
  onDismiss: () => void;
};

type DistanceUnitOption = {
  value: DistanceUnit;
  label: string;
  subtitle: string;
};

const DISTANCE_UNIT_OPTIONS: DistanceUnitOption[] = [
  { value: "km", label: "Kilometers", subtitle: "Metric" },
  { value: "miles", label: "Miles", subtitle: "Imperial" },
];

export function SettingsModal({ visible, onDismiss }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const settingsStore = useMemo(() => new SettingsStore(), []);

  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    let isMounted = true;
    setLoading(true);
    settingsStore
      .getSettings()
      .then((loaded) => {
        if (!isMounted) return;
        setSettings(loaded);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [visible, settingsStore]);

  const updateSettings = async (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
    await settingsStore.updateSettings(partial);
  };

  const handleSetDistanceUnit = async (unit: DistanceUnit) => {
    if (unit === settings.distanceUnit) return;
    await updateSettings({ distanceUnit: unit });
  };

  const handleChangeDistance = async (delta: number) => {
    // defaultDistance is always stored in km
    // If miles selected, convert delta to km
    const deltaInKm = settings.distanceUnit === "miles" ? delta * 1.60934 : delta;
    const nextKm = Math.max(
      DISTANCE_MIN,
      Math.min(DISTANCE_MAX, settings.defaultDistance + deltaInKm)
    );
    if (Math.abs(nextKm - settings.defaultDistance) < 0.01) return;
    await updateSettings({ defaultDistance: nextKm });
  };

  const handleToggleHaptics = async (value: boolean) => {
    await updateSettings({ hapticFeedback: value });
    if (value) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleDismiss = async () => {
    if (settings.hapticFeedback) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onDismiss();
  };

  return (
    <NativeModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleDismiss}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={handleDismiss} />

        <SafeAreaView
          edges={["bottom"]}
          style={[
            styles.sheetContainer,
            {
              backgroundColor: theme.colors.surface,
              paddingBottom: Math.max(insets.bottom, 16),
            },
          ]}
        >
          <View style={styles.handleWrapper}>
            <View
              style={[styles.handle, { backgroundColor: theme.colors.outlineVariant }]}
            />
          </View>

          <View style={styles.body}>
            <View style={styles.headerRow}>
              <Text variant="titleLarge" style={styles.title}>
                Settings
              </Text>
            </View>

            {loading ? (
              <View style={styles.loading}>
                <ActivityIndicator />
              </View>
            ) : (
              <>
                <ScrollView
                  style={styles.scroll}
                  contentContainerStyle={styles.scrollContent}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  <List.Section>
                    <List.Subheader>Distance unit</List.Subheader>
                    <View style={styles.segmentRow}>
                      {DISTANCE_UNIT_OPTIONS.map((option) => {
                        const active = option.value === settings.distanceUnit;
                        return (
                          <Button
                            key={option.value}
                            mode={active ? "contained" : "outlined"}
                            compact
                            onPress={() => handleSetDistanceUnit(option.value)}
                            style={styles.segmentButton}
                            labelStyle={styles.segmentLabel}
                          >
                            {option.label}
                          </Button>
                        );
                      })}
                    </View>
                  </List.Section>

                  <Divider style={styles.divider} />

                  <List.Section>
                    <List.Subheader>Defaults</List.Subheader>
                    <List.Item
                      title="Search radius"
                      description={`${
                        settings.distanceUnit === "miles" 
                          ? Math.round(settings.defaultDistance / 1.60934)
                          : Math.round(settings.defaultDistance)
                      } ${settings.distanceUnit}`}
                      left={(props) => <List.Icon {...props} icon="map-marker-distance" />}
                      right={() => {
                        const displayValue = settings.distanceUnit === "miles" 
                          ? Math.round(settings.defaultDistance / 1.60934)
                          : settings.defaultDistance;
                        return (
                          <View style={styles.stepper}>
                            <Button
                              mode="outlined"
                              compact
                              onPress={() => handleChangeDistance(-1)}
                              disabled={displayValue <= DISTANCE_MIN}
                            >
                              −
                            </Button>
                            <Button
                              mode="outlined"
                              compact
                              onPress={() => handleChangeDistance(1)}
                              disabled={displayValue >= DISTANCE_MAX}
                            >
                              +
                            </Button>
                          </View>
                        );
                      }}
                    />
                  </List.Section>

                  <Divider style={styles.divider} />

                  <List.Section>
                    <List.Subheader>Feedback</List.Subheader>
                    <List.Item
                      title="Haptic feedback"
                      description="Vibrate when performing key actions"
                      left={(props) => <List.Icon {...props} icon="vibrate" />}
                      right={() => (
                        <Switch
                          value={settings.hapticFeedback}
                          onValueChange={handleToggleHaptics}
                        />
                      )}
                    />
                  </List.Section>
                </ScrollView>

                <View
                  style={[
                    styles.footer,
                    { paddingBottom: 8 },
                  ]}
                >
                  <Button
                    mode="contained"
                    onPress={handleDismiss}
                    style={styles.footerButton}
                    contentStyle={styles.footerButtonContent}
                  >
                    Done
                  </Button>
                </View>
              </>
            )}
          </View>
        </SafeAreaView>
      </View>
    </NativeModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  backdrop: {
    flex: 1,
  },
  sheetContainer: {
    width: "100%",
    maxHeight: "90%",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
    alignSelf: "stretch",
    flexGrow: 0,
    flexShrink: 1,
  },
  handleWrapper: {
    alignItems: "center",
    paddingTop: 12,
    paddingBottom: 4,
    backgroundColor: "transparent",
  },
  handle: {
    width: 42,
    height: 4,
    borderRadius: 999,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    maxHeight: "100%",
    flexShrink: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    fontWeight: "700",
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
  },
  scroll: {
    maxHeight: "100%",
    flexGrow: 0,
    flexShrink: 1,
  },
  scrollContent: {
    paddingBottom: 16,
    gap: 16,
  },
  segmentRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  segmentButton: {
    flex: 1,
    borderRadius: 999,
  },
  segmentLabel: {
    fontWeight: "600",
  },
  divider: {
    marginVertical: 8,
  },
  stepper: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  footer: {
    paddingTop: 12,
  },
  footerButton: {
    borderRadius: 14,
  },
  footerButtonContent: {
    paddingVertical: 6,
  },
});
