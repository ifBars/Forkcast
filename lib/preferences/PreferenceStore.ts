import { HISTORY_KEYS } from "@/types/history";
import type { Preferences } from "@/types/preferences";
import AsyncStorage from "@react-native-async-storage/async-storage";

export class PreferenceStore {
  async getLastPreferences(): Promise<Preferences | undefined> {
    const raw = await AsyncStorage.getItem(HISTORY_KEYS.lastPreferences);
    return raw ? (JSON.parse(raw) as Preferences) : undefined;
  }

  async setLastPreferences(preferences: Preferences): Promise<void> {
    await AsyncStorage.setItem(
      HISTORY_KEYS.lastPreferences,
      JSON.stringify(preferences)
    );
  }
}


