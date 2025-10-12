import type { GeoPoint, Preferences } from "./preferences";

export interface PastChoice {
  timestamp: number;
  preferences: Preferences;
  location: GeoPoint;
}

export type DecisionOrigin = "spin" | "manual";

export interface PickRecord {
  timestamp: number;
  placeId: string;
  name: string;
  origin: DecisionOrigin;
}

export interface HistoryState {
  picks: PickRecord[];
  dislikedPlaceIds: string[];
  lastPreferences?: Preferences;
  lastLocation?: GeoPoint;
}

export const HISTORY_KEYS = {
  lastPreferences: "dd:last-preferences",
  history: "dd:history",
  dislikes: "dd:disliked-places",
  lastLocation: "dd:last-location",
} as const;


