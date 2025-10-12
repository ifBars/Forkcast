import Constants from "expo-constants";

type GeoapifyConfig = {
  apiKey: string;
  baseUrl: string;
  detailsBaseUrl: string;
};

export function getGeoapifyConfig(): GeoapifyConfig {
  const envKey = process.env.EXPO_PUBLIC_GEOAPIFY_API_KEY;
  const extra: any = Constants.expoConfig?.extra ?? {};
  const apiKey = envKey ?? extra?.EXPO_PUBLIC_GEOAPIFY_API_KEY;
  const baseUrl = extra?.GEOAPIFY_BASE_URL ?? "https://api.geoapify.com/v2/places";
  const detailsBaseUrl = extra?.GEOAPIFY_DETAILS_BASE_URL ?? "https://api.geoapify.com/v2/place-details";
  if (!apiKey) {
    throw new Error("Missing Geoapify API key. Set EXPO_PUBLIC_GEOAPIFY_API_KEY.");
  }
  return { apiKey, baseUrl, detailsBaseUrl };
}


