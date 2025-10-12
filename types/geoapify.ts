import type { GeoPoint } from "@/types/preferences";

export interface GeoapifyFeatureCollection {
  type: "FeatureCollection";
  features: GeoapifyFeature[];
}

export interface GeoapifyFeature {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number]; // [lon, lat]
  };
  properties: GeoapifyProperties;
}

export interface GeoapifyProperties {
  place_id: string;
  name?: string;
  categories?: string[];
  distance?: number; // meters, if provided
  lon?: number;
  lat?: number;
  opening_hours?:
    | string
    | {
        open_now?: boolean;
        monday?: string;
        tuesday?: string;
        wednesday?: string;
        thursday?: string;
        friday?: string;
        saturday?: string;
        sunday?: string;
      };
  address_line1?: string;
  address_line2?: string;
  street?: string;
  housenumber?: string;
  city?: string;
  postcode?: string;
  county?: string;
  state?: string;
  country?: string;
  formatted?: string;
  rating?: number; // not always present
  website?: string;
  contact?: {
    phone?: string;
    email?: string;
    fax?: string;
    website?: string;
  };
  datasource?: {
    raw?: {
      phone?: string;
      opening_hours?: string;
      email?: string;
      website?: string;
      cuisine?: string;
      smoking?: string;
      [key: string]: any;
    };
  };
  facilities?:
    | string[]
    | {
        smoking?: boolean;
        [key: string]: any;
      };
  wheelchair?: string;
  internet_access?: string;
  cuisine?: string;
  catering?: {
    cuisine?: string | string[];
  };
  brand?: string;
  feature_type?: string;
  timezone?: {
    name?: string;
    offset_STD?: string;
    offset_DST?: string;
  };
}

export interface RestaurantItem {
  id: string;
  name: string;
  distanceMeters?: number;
  categories: string[];
  coordinates: { latitude: number; longitude: number };
  openNow?: boolean;
  rating?: number;
}

export interface PlaceDetailsContact {
  phone?: string;
  email?: string;
  website?: string;
}

export interface PlaceDetailsAddress {
  formatted?: string;
  line1?: string;
  line2?: string;
  street?: string;
  houseNumber?: string;
  city?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
}

export interface PlaceDetailsOpeningHours {
  raw?: string;
  byDay: Record<string, string>;
  is24Hours?: boolean;
  openNow?: boolean;
}

export interface PlaceDetailsAttributes {
  smoking?: boolean;
}

export interface PlaceDetails {
  id: string;
  name: string;
  coordinates: GeoPoint;
  categories: string[];
  categoryLabels: string[];
  cuisines: string[];
  contact: PlaceDetailsContact;
  address: PlaceDetailsAddress;
  openingHours: PlaceDetailsOpeningHours;
  attributes: PlaceDetailsAttributes;
  timezone?: string;
  rating?: number;
}


