export type DineMode = "quick" | "sit_down";

export type PriceTier = 1 | 2 | 3 | 4;

export type Cuisine =
  | "italian"
  | "mexican"
  | "chinese"
  | "japanese"
  | "indian"
  | "thai"
  | "mediterranean"
  | "vegan"
  | "vegetarian"
  | "bbq"
  | "burgers"
  | "pizza"
  | "seafood"
  | "dessert"
  | "coffee";

export type GeoPoint = {
  latitude: number;
  longitude: number;
};

export interface Preferences {
  cuisines: Cuisine[];
  distanceKm: number; // 1–25 (always stored in kilometers, regardless of display unit)
  dineMode: DineMode;
  priceTier?: PriceTier; // optional — Geoapify has limited price data
  openNow?: boolean;
}


