import type { GeoapifyFeature, RestaurantItem } from "@/types/geoapify";
import type { Cuisine, DineMode, Preferences } from "@/types/preferences";

// Map cuisines to cuisine keywords in categories or catering.cuisine field
const CUISINE_KEYWORDS: Record<Cuisine, string[]> = {
  italian: ["italian"],
  mexican: ["mexican", "tex-mex"],
  chinese: ["chinese"],
  japanese: ["japanese", "sushi"],
  indian: ["indian"],
  thai: ["thai"],
  mediterranean: ["mediterranean", "greek", "turkish"],
  vegan: ["vegan"],
  vegetarian: ["vegetarian"],
  bbq: ["barbecue", "bbq"],
  burgers: ["burger"],
  pizza: ["pizza"],
  seafood: ["seafood", "fish"],
  dessert: ["dessert", "ice_cream"],
  coffee: ["coffee", "coffee_shop"],
};

function toRestaurantItem(feature: GeoapifyFeature): RestaurantItem {
  const { properties, geometry } = feature;
  const [lon, lat] = geometry.coordinates;
  return {
    id: properties.place_id,
    name: properties.name ?? "Unnamed",
    distanceMeters: properties.distance,
    categories: properties.categories ?? [],
    coordinates: { latitude: lat, longitude: lon },
    openNow: typeof properties.opening_hours === "object" ? properties.opening_hours?.open_now : undefined,
    rating: properties.rating,
  };
}

/**
 * Checks if restaurant matches the dine mode preference
 */
function matchesDineMode(
  restaurantCategories: string[],
  dineMode: DineMode
): boolean {
  const hasRestaurant = restaurantCategories.some(cat => 
    cat.includes("catering.restaurant") || cat === "restaurant"
  );
  const hasFastFood = restaurantCategories.some(cat => 
    cat.includes("catering.fast_food") || cat === "fast_food"
  );
  const hasCafe = restaurantCategories.some(cat => 
    cat.includes("catering.cafe") || cat === "cafe"
  );

  if (dineMode === "sit_down") {
    // Sit-down includes restaurants and cafes, but not fast food
    return (hasRestaurant || hasCafe) && !hasFastFood;
  } else {
    // Quick bite includes fast food and cafes
    return hasFastFood || (!hasRestaurant && hasCafe);
  }
}

/**
 * Checks if a restaurant matches any of the selected cuisine preferences
 */
function matchesCuisinePreference(
  feature: GeoapifyFeature,
  selectedCuisines: Cuisine[]
): boolean {
  // If no cuisines selected, accept all restaurants
  if (selectedCuisines.length === 0) return true;

  const restaurantCategories = (feature.properties.categories ?? []).map(c => c.toLowerCase());
  const cuisineValue = feature.properties.catering?.cuisine;
  const cateringCuisine = (Array.isArray(cuisineValue) ? cuisineValue.join(" ") : cuisineValue || "").toLowerCase();
  
  // Check if any selected cuisine matches
  return selectedCuisines.some(cuisine => {
    const keywords = CUISINE_KEYWORDS[cuisine] ?? [];
    return keywords.some(keyword => {
      // Check in categories
      const inCategories = restaurantCategories.some(cat => cat.includes(keyword));
      // Check in catering.cuisine field
      const inCateringCuisine = cateringCuisine.includes(keyword);
      return inCategories || inCateringCuisine;
    });
  });
}

export function rankAndFilter(
  features: GeoapifyFeature[],
  preferences: Preferences
): RestaurantItem[] {
  // Filter features first, then convert to RestaurantItem
  const filtered = features.filter((feature) => {
    // Filter out unnamed restaurants
    if (!feature.properties.name || feature.properties.name === "Unnamed") return false;

    // Filter by dine mode
    if (!matchesDineMode(feature.properties.categories ?? [], preferences.dineMode)) {
      return false;
    }

    // Filter by cuisine preferences
    if (!matchesCuisinePreference(feature, preferences.cuisines)) {
      return false;
    }

    return true;
  });

  const items = filtered.map(toRestaurantItem);

  // Filter by open status if requested
  const finalItems = items.filter((it) => {
    if (preferences.openNow === true && it.openNow === false) return false;
    return true;
  });

  // Ranking: open now first, then by distance, then rating desc
  return finalItems.sort((a, b) => {
    const aOpen = a.openNow ? 1 : 0;
    const bOpen = b.openNow ? 1 : 0;
    if (aOpen !== bOpen) return bOpen - aOpen;
    const aDist = a.distanceMeters ?? Number.POSITIVE_INFINITY;
    const bDist = b.distanceMeters ?? Number.POSITIVE_INFINITY;
    if (aDist !== bDist) return aDist - bDist;
    const aRating = a.rating ?? 0;
    const bRating = b.rating ?? 0;
    return bRating - aRating;
  });
}


