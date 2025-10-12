import { getGeoapifyConfig } from "@/lib/config";
import { rankAndFilter } from "@/lib/decision/DecisionEngine";
import { mapCategories } from "@/lib/geoapify/categories";
import { parseGeoapifyPlaceDetails } from "@/lib/geoapify/placeDetails";
import type {
  GeoapifyFeatureCollection,
  PlaceDetails,
  RestaurantItem,
} from "@/types/geoapify";
import type { GeoPoint, Preferences } from "@/types/preferences";

export class GeoapifyClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly detailsBaseUrl: string;

  constructor(apiKey?: string, baseUrl?: string, detailsBaseUrl?: string) {
    const cfg = getGeoapifyConfig();
    this.apiKey = apiKey ?? cfg.apiKey;
    this.baseUrl = baseUrl ?? cfg.baseUrl;
    this.detailsBaseUrl = detailsBaseUrl ?? cfg.detailsBaseUrl;
  }

  async searchRestaurants(
    preferences: Preferences,
    location: GeoPoint
  ): Promise<RestaurantItem[]> {
    const categories = mapCategories(preferences);
    const radius = Math.max(250, Math.floor(preferences.distanceKm * 1000));
    
    // Build URL with proper parameters
    const params = new URLSearchParams({
      categories,
      filter: `circle:${location.longitude},${location.latitude},${radius}`,
      bias: `proximity:${location.longitude},${location.latitude}`,
      limit: "30",
      apiKey: this.apiKey,
    });
    
    // Note: Geoapify doesn't support "open_now" as a condition parameter
    // We filter by open_now client-side in the rankAndFilter function

    const url = `${this.baseUrl}?${params.toString()}`;
    console.log("Geoapify request URL:", url);
    
    const res = await fetch(url);
    if (!res.ok) {
      const errorText = await res.text();
      console.error("Geoapify error:", res.status, errorText);
      throw new Error(`Geoapify error ${res.status}: ${errorText}`);
    }
    const json = (await res.json()) as GeoapifyFeatureCollection;
    return rankAndFilter(json.features ?? [], preferences);
  }

  async getPlaceDetails(placeId: string): Promise<PlaceDetails> {
    // Use the Place Details API endpoint
    const params = new URLSearchParams({ 
      id: placeId,
      apiKey: this.apiKey 
    });
    const url = `${this.detailsBaseUrl}?${params.toString()}`;
    console.log("Geoapify place details URL:", url);
    const res = await fetch(url);
    if (!res.ok) {
      const errorText = await res.text();
      console.error("Geoapify place details error:", res.status, errorText);
      throw new Error(`Geoapify error ${res.status}: ${errorText}`);
    }
    const json = (await res.json()) as GeoapifyFeatureCollection;
    const parsed = parseGeoapifyPlaceDetails(json);
    if (!parsed) {
      throw new Error("Geoapify did not return place details");
    }
    return parsed;
  }
}


