import type {
    GeoapifyFeature,
    GeoapifyFeatureCollection,
    GeoapifyProperties,
    PlaceDetails,
    PlaceDetailsOpeningHours,
} from "@/types/geoapify";

const DAY_CODES = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"] as const;
const DAY_NAMES: Record<(typeof DAY_CODES)[number], string> = {
  Mo: "Monday",
  Tu: "Tuesday",
  We: "Wednesday",
  Th: "Thursday",
  Fr: "Friday",
  Sa: "Saturday",
  Su: "Sunday",
};

const DAY_ALIASES: Record<string, (typeof DAY_CODES)[number]> = {
  mo: "Mo",
  mon: "Mo",
  monday: "Mo",
  tu: "Tu",
  tue: "Tu",
  tues: "Tu",
  tuesday: "Tu",
  we: "We",
  wed: "We",
  wednesday: "We",
  th: "Th",
  thu: "Th",
  thur: "Th",
  thurs: "Th",
  thursday: "Th",
  fr: "Fr",
  fri: "Fr",
  friday: "Fr",
  sa: "Sa",
  sat: "Sa",
  saturday: "Sa",
  su: "Su",
  sun: "Su",
  sunday: "Su",
};

const CLOSED_LABEL = "Closed";
const OPEN_ALL_DAY = "Open 24 hours";

type DayCode = (typeof DAY_CODES)[number];

function createDefaultSchedule(): Record<string, string> {
  return {
    Monday: CLOSED_LABEL,
    Tuesday: CLOSED_LABEL,
    Wednesday: CLOSED_LABEL,
    Thursday: CLOSED_LABEL,
    Friday: CLOSED_LABEL,
    Saturday: CLOSED_LABEL,
    Sunday: CLOSED_LABEL,
  };
}

function normalizeDayCode(token: string): DayCode | undefined {
  const cleaned = token.trim();
  if (!cleaned) return undefined;
  const direct = DAY_CODES.find((code) => code.toLowerCase() === cleaned.slice(0, 2).toLowerCase());
  if (direct) return direct;
  const alias = DAY_ALIASES[cleaned.toLowerCase()];
  if (alias) return alias;
  return undefined;
}

function expandDayToken(token: string): string[] {
  const trimmed = token.trim();
  if (!trimmed) return [];
  if (trimmed.includes("-")) {
    const [startToken, endToken] = trimmed.split("-");
    const startCode = normalizeDayCode(startToken);
    const endCode = normalizeDayCode(endToken);
    if (!startCode || !endCode) return [];
    const startIndex = DAY_CODES.indexOf(startCode);
    const endIndex = DAY_CODES.indexOf(endCode);
    if (startIndex === -1 || endIndex === -1) return [];

    const dayNames: string[] = [];
    if (startIndex <= endIndex) {
      for (let i = startIndex; i <= endIndex; i++) {
        dayNames.push(DAY_NAMES[DAY_CODES[i]]);
      }
      return dayNames;
    }
    // Handle wrapped ranges such as "Fr-Mo"
    for (let i = startIndex; i < DAY_CODES.length; i++) {
      dayNames.push(DAY_NAMES[DAY_CODES[i]]);
    }
    for (let i = 0; i <= endIndex; i++) {
      dayNames.push(DAY_NAMES[DAY_CODES[i]]);
    }
    return dayNames;
  }

  const singleCode = normalizeDayCode(trimmed);
  return singleCode ? [DAY_NAMES[singleCode]] : [];
}

function assignTime(
  schedule: Record<string, string>,
  day: string,
  time: string
) {
  const existing = schedule[day];
  if (!existing || existing === CLOSED_LABEL) {
    schedule[day] = time;
    return;
  }
  if (existing.includes(time)) return;
  schedule[day] = `${existing}, ${time}`;
}

function parseOpeningHoursValue(properties: GeoapifyProperties): PlaceDetailsOpeningHours {
  const schedule = createDefaultSchedule();
  const openingHours = properties.opening_hours;
  let openNow: boolean | undefined;
  const rawString =
    typeof openingHours === "string"
      ? openingHours
      : properties.datasource?.raw?.opening_hours ?? undefined;

  if (openingHours && typeof openingHours === "object") {
    const entries = Object.entries(openingHours) as Array<[
      string,
      string | boolean | undefined
    ]>;
    for (const [key, value] of entries) {
      if (key === "open_now") {
        if (typeof value === "boolean") {
          openNow = value;
        }
        continue;
      }
      if (typeof value !== "string" || !value.trim()) continue;
      const dayName = key.charAt(0).toUpperCase() + key.slice(1);
      if (dayName in schedule) {
        schedule[dayName] = value.trim();
      }
    }
  }

  if (!rawString) {
    return { raw: undefined, byDay: schedule, openNow };
  }

  const trimmed = rawString.trim();
  if (!trimmed) {
    return { raw: rawString, byDay: schedule, openNow };
  }

  if (trimmed.toLowerCase() === "24/7") {
    const allDay = createDefaultSchedule();
    Object.keys(allDay).forEach((day) => {
      allDay[day] = OPEN_ALL_DAY;
    });
    return { raw: rawString, byDay: allDay, is24Hours: true, openNow };
  }

  const rules = trimmed
    .split(";")
    .map((rule) => rule.trim())
    .filter(Boolean);

  for (const rule of rules) {
    // Try to match format with days: "Mo-Su 10:00-22:00"
    const matchWithDays = rule.match(/^([A-Za-z ,\-]+)\s+(.*)$/);
    
    if (matchWithDays) {
      const [, dayPart, timePart] = matchWithDays;
      const chunks = dayPart.split(",").map((part) => part.trim()).filter(Boolean);
      for (const chunk of chunks) {
        const days = expandDayToken(chunk);
        days.forEach((day) => assignTime(schedule, day, timePart));
      }
    } else {
      // Try to match format without days (just time): "05:00-24:00"
      // This format applies to all days
      const matchTimeOnly = rule.match(/^\d{1,2}:\d{2}/);
      if (matchTimeOnly) {
        // Apply this time to all days
        Object.keys(schedule).forEach((day) => {
          assignTime(schedule, day, rule);
        });
      }
    }
  }

  return { raw: rawString, byDay: schedule, openNow };
}

function humanizeCategory(category: string): string | undefined {
  if (!category) return undefined;
  const token = category.split(".").pop();
  if (!token) return undefined;
  const spaced = token.replace(/_/g, " ");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function titleCase(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function collectCuisineTokens(properties: GeoapifyProperties): string[] {
  const values = new Set<string>();

  const addValue = (input?: string | string[]) => {
    if (!input) return;
    if (Array.isArray(input)) {
      input.forEach((entry) => addValue(entry));
      return;
    }
    input
      .split(/[;,]/)
      .map((segment) => segment.trim())
      .filter(Boolean)
      .forEach((segment) => values.add(segment.toLowerCase()));
  };

  addValue(properties.catering?.cuisine);
  addValue(properties.cuisine);
  addValue(properties.datasource?.raw?.cuisine);

  (properties.categories ?? []).forEach((category) => {
    const cuisineMatch = category.match(/catering\.(?:restaurant|fast_food)\.([^\.]+)/);
    if (!cuisineMatch) return;
    const token = cuisineMatch[1].replace(/_/g, " ");
    addValue(token);
  });

  return Array.from(values).map(titleCase);
}

function pickPhone(properties: GeoapifyProperties): string | undefined {
  return (
    properties.contact?.phone ??
    properties.datasource?.raw?.phone
  );
}

function pickEmail(properties: GeoapifyProperties): string | undefined {
  return (
    properties.contact?.email ??
    properties.datasource?.raw?.email
  );
}

function pickWebsite(properties: GeoapifyProperties): string | undefined {
  return (
    properties.website ??
    properties.contact?.website ??
    properties.datasource?.raw?.website
  );
}

function parseSmoking(value: unknown): boolean | undefined {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const lowered = value.toLowerCase();
    if (["no", "false", "none", "not permitted"].includes(lowered)) return false;
    if (["yes", "true", "permitted"].includes(lowered)) return true;
  }
  return undefined;
}

function extractSmoking(properties: GeoapifyProperties): boolean | undefined {
  const { facilities } = properties;
  if (facilities && !Array.isArray(facilities) && typeof facilities.smoking === "boolean") {
    return facilities.smoking;
  }
  if (properties.datasource?.raw?.smoking) {
    return parseSmoking(properties.datasource.raw.smoking);
  }
  return undefined;
}

function extractCoordinates(feature: GeoapifyFeature): { latitude: number; longitude: number } {
  const coords = feature.geometry?.coordinates;
  if (Array.isArray(coords) && coords.length === 2) {
    const [longitude, latitude] = coords;
    return { latitude, longitude };
  }
  const { lat, lon } = feature.properties;
  return {
    latitude: lat ?? 0,
    longitude: lon ?? 0,
  };
}

export function parseGeoapifyPlaceDetails(
  collection: GeoapifyFeatureCollection
): PlaceDetails | undefined {
  const feature = collection.features?.[0];
  if (!feature) return undefined;
  const { properties } = feature;

  const categories = Array.from(new Set(properties.categories ?? []));
  const categoryLabels = categories
    .map(humanizeCategory)
    .filter(Boolean) as string[];

  const cuisines = collectCuisineTokens(properties);
  const openingHours = parseOpeningHoursValue(properties);
  const coordinates = extractCoordinates(feature);

  return {
    id: properties.place_id,
    name: properties.name ?? "Unnamed",
    coordinates,
    categories,
    categoryLabels,
    cuisines,
    contact: {
      phone: pickPhone(properties),
      email: pickEmail(properties),
      website: pickWebsite(properties),
    },
    address: {
      formatted: properties.formatted,
      line1: properties.address_line1,
      line2: properties.address_line2,
      street: properties.street,
      houseNumber: properties.housenumber,
      city: properties.city,
      county: properties.county,
      state: properties.state,
      postcode: properties.postcode,
      country: properties.country,
    },
    openingHours,
    attributes: {
      smoking: extractSmoking(properties),
    },
    timezone: properties.timezone?.name,
    rating: properties.rating,
  };
}
