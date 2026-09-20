/**
 * PackPilot domain model.
 *
 * Two layers live here:
 *  1. The *AI contract* (`GeneratedList`) — exactly what the model is asked to
 *     return. It is intentionally narrow and stable so we can swap providers
 *     without touching the UI.
 *  2. The *app model* (`Trip`, `PackingItem`) — what we persist locally and
 *     render. It carries extra fields (ids, checked state) that the model has
 *     no business knowing about.
 */

/* ----------------------------- Input ----------------------------- */

export const TRIP_STYLES = [
  "vacation",
  "business",
  "beach",
  "hiking",
  "city-break",
  "ski",
  "backpacking",
  "festival",
  "visiting-family",
] as const;

export type TripStyle = (typeof TRIP_STYLES)[number];

export const LUGGAGE_TYPES = ["personal-item", "carry-on", "checked"] as const;

export type LuggageType = (typeof LUGGAGE_TYPES)[number];

export interface Travelers {
  adults: number;
  kids: number;
  babies: number;
}

export interface TripDraft {
  destination: string;
  startDate: string; // ISO yyyy-mm-dd
  endDate: string; // ISO yyyy-mm-dd
  travelers: Travelers;
  luggage: LuggageType;
  style: TripStyle;
}

/* --------------------------- AI contract -------------------------- */

export const CATEGORY_IDS = [
  "essentials",
  "clothing",
  "toiletries",
  "electronics",
  "health",
  "documents",
  "gear",
  "kids",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

/** A single line item as returned by the model. */
export interface GeneratedItem {
  name: string;
  quantity: number;
  /** The model's "you will regret forgetting this" flag. */
  essential?: boolean;
  /** Short justification, e.g. "Tokyo hits 4°C in December". */
  reason?: string;
}

export interface GeneratedCategory {
  category: CategoryId;
  items: GeneratedItem[];
}

/**
 * The strict shape every provider must return. Kept flat and boring on
 * purpose — no markdown, no prose, so the UI can render it deterministically.
 */
export interface GeneratedList {
  title: string;
  /** One-sentence rationale for the list as a whole. */
  summary: string;
  categories: GeneratedCategory[];
  /** Items people most commonly forget for this trip type. */
  forgottenItems: string[];
  /** Optional packing tips, rendered as a short list. */
  tips?: string[];
}

/* --------------------------- App model ---------------------------- */

export interface PackingItem {
  id: string;
  name: string;
  quantity: number;
  category: CategoryId;
  checked: boolean;
  essential: boolean;
  reason?: string;
}

export interface Trip extends TripDraft {
  id: string;
  createdAt: string;
  updatedAt: string;
  title: string;
  summary: string;
  items: PackingItem[];
  forgottenItems: string[];
  tips: string[];
  /** Snapshot of the weather used when the list was generated. */
  weather?: WeatherSummary;
}

/* ---------------------------- Weather ----------------------------- */

export type Climate =
  | "freezing"
  | "cold"
  | "mild"
  | "warm"
  | "hot"
  | "tropical";

export interface WeatherDay {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitationChance: number;
  code: number;
  label: string;
  emoji: string;
}

export interface WeatherSummary {
  place: string;
  latitude: number;
  longitude: number;
  /**
   * `forecast` = real data from Open-Meteo.
   * `seasonal` = our estimate for trips further out than the forecast window,
   * because no honest forecast exists 3 months ahead.
   */
  source: "forecast" | "seasonal";
  climate: Climate;
  avgHigh: number;
  avgLow: number;
  rainy: boolean;
  days: WeatherDay[];
  advice: string[];
}

/* ---------------------------- Checklist --------------------------- */

export interface ChecklistProgress {
  packed: number;
  total: number;
  percent: number;
}
