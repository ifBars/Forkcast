import { GeoapifyClient } from "@/lib/geoapify/GeoapifyClient";
import type { RestaurantItem } from "@/types/geoapify";
import type { GeoPoint, Preferences } from "@/types/preferences";
import { QueryKey, useQuery } from "@tanstack/react-query";

export function useNearbyRestaurants(
  preferences: Preferences | undefined,
  location: GeoPoint | undefined
) {
  const client = new GeoapifyClient();
  const key: QueryKey = ["restaurants", preferences, location];

  return useQuery<RestaurantItem[]>({
    queryKey: key,
    queryFn: async () => {
      if (!preferences || !location) return [];
      return client.searchRestaurants(preferences, location);
    },
    enabled: Boolean(preferences && location),
    staleTime: 5 * 60 * 1000,
  });
}


