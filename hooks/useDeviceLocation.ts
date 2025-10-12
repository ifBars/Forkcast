import type { GeoPoint } from "@/types/preferences";
import * as Location from "expo-location";
import { useEffect, useState } from "react";

export function useDeviceLocation() {
  const [location, setLocation] = useState<GeoPoint | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setError("Location permission denied");
          setLoading(false);
          return;
        }
        const pos = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      } catch (e: any) {
        setError(e?.message ?? "Failed to get location");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return { location, error, loading };
}


