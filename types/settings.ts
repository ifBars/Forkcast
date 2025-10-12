export type DistanceUnit = "km" | "miles";

export interface AppSettings {
  distanceUnit: DistanceUnit;
  defaultDistance: number; // Always stored in kilometers
  hapticFeedback: boolean;
}

export const DEFAULT_SETTINGS: AppSettings = {
  distanceUnit: "km",
  defaultDistance: 5,
  hapticFeedback: true,
};

export const SETTINGS_KEY = "dd:settings";

