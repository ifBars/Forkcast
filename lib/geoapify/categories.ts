import type { Preferences } from "@/types/preferences";

export function mapCategories(preferences: Preferences): string {
  // Search for all catering places - we'll filter by dineMode and cuisines on the client side
  // This ensures we don't miss any restaurants due to overly-specific category filtering
  return "catering";
}


