import type { AppSettings } from "@/types/settings";
import { DEFAULT_SETTINGS, SETTINGS_KEY } from "@/types/settings";
import AsyncStorage from "@react-native-async-storage/async-storage";

export class SettingsStore {
  async getSettings(): Promise<AppSettings> {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    return raw ? (JSON.parse(raw) as AppSettings) : DEFAULT_SETTINGS;
  }

  async setSettings(settings: AppSettings): Promise<void> {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }

  async updateSettings(partial: Partial<AppSettings>): Promise<AppSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...partial };
    await this.setSettings(updated);
    return updated;
  }
}

