import type { HistoryState, PickRecord } from "@/types/history";
import { HISTORY_KEYS } from "@/types/history";
import type { GeoPoint } from "@/types/preferences";
import AsyncStorage from "@react-native-async-storage/async-storage";

export class HistoryStore {
  async getHistory(): Promise<HistoryState> {
    const [historyRaw, dislikesRaw, lastPrefsRaw, lastLocRaw] =
      await Promise.all([
        AsyncStorage.getItem(HISTORY_KEYS.history),
        AsyncStorage.getItem(HISTORY_KEYS.dislikes),
        AsyncStorage.getItem(HISTORY_KEYS.lastPreferences),
        AsyncStorage.getItem(HISTORY_KEYS.lastLocation),
      ]);

    return {
      picks: historyRaw ? (JSON.parse(historyRaw) as PickRecord[]) : [],
      dislikedPlaceIds: dislikesRaw ? (JSON.parse(dislikesRaw) as string[]) : [],
      lastPreferences: lastPrefsRaw ? JSON.parse(lastPrefsRaw) : undefined,
      lastLocation: lastLocRaw ? JSON.parse(lastLocRaw) : undefined,
    };
  }

  async addPick(record: PickRecord): Promise<void> {
    const current = await this.getHistory();
    const next = [record, ...current.picks].slice(0, 100);
    await AsyncStorage.setItem(HISTORY_KEYS.history, JSON.stringify(next));
  }

  async addDislike(placeId: string): Promise<void> {
    const current = await this.getHistory();
    const set = new Set(current.dislikedPlaceIds);
    set.add(placeId);
    await AsyncStorage.setItem(
      HISTORY_KEYS.dislikes,
      JSON.stringify(Array.from(set))
    );
  }

  async saveLastLocation(location: GeoPoint): Promise<void> {
    await AsyncStorage.setItem(
      HISTORY_KEYS.lastLocation,
      JSON.stringify(location)
    );
  }
}


