import type { LuggageType, TripStyle } from "./types";

/**
 * Display metadata for the two enum-ish choices.
 * Centralized so the wizard, the review screen, and the trip cards can never
 * disagree about what a style is called.
 */
export interface StyleMeta {
  id: TripStyle;
  label: string;
  emoji: string;
  description: string;
}

export const STYLE_META: StyleMeta[] = [
  {
    id: "vacation",
    label: "Vacation",
    emoji: "🏝️",
    description: "Relaxed, mixed days",
  },
  {
    id: "city-break",
    label: "City break",
    emoji: "🏙️",
    description: "Walking, food, museums",
  },
  {
    id: "beach",
    label: "Beach",
    emoji: "🌊",
    description: "Sun, sand, water",
  },
  {
    id: "hiking",
    label: "Hiking",
    emoji: "🥾",
    description: "Trails and altitude",
  },
  {
    id: "business",
    label: "Business",
    emoji: "💼",
    description: "Meetings and formal wear",
  },
  {
    id: "ski",
    label: "Ski",
    emoji: "🎿",
    description: "Snow and sub-zero",
  },
  {
    id: "backpacking",
    label: "Backpacking",
    emoji: "🎒",
    description: "Long, light, laundromats",
  },
  {
    id: "festival",
    label: "Festival",
    emoji: "🎪",
    description: "Outdoors, standing, loud",
  },
  {
    id: "visiting-family",
    label: "Family visit",
    emoji: "🏡",
    description: "Staying with people",
  },
];

export function styleLabel(style: TripStyle): string {
  return STYLE_META.find((s) => s.id === style)?.label ?? style;
}

export function styleEmoji(style: TripStyle): string {
  return STYLE_META.find((s) => s.id === style)?.emoji ?? "✈️";
}

export interface LuggageMeta {
  id: LuggageType;
  label: string;
  emoji: string;
  description: string;
}

export const LUGGAGE_META: LuggageMeta[] = [
  {
    id: "personal-item",
    label: "Personal item",
    emoji: "👜",
    description: "Under-seat only. Ruthlessly minimal.",
  },
  {
    id: "carry-on",
    label: "Carry-on",
    emoji: "🧳",
    description: "One cabin bag. Liquids under 100ml.",
  },
  {
    id: "checked",
    label: "Checked bag",
    emoji: "📦",
    description: "Full-size toiletries and bulkier gear are fine.",
  },
];

export function luggageLabel(luggage: LuggageType): string {
  return LUGGAGE_META.find((l) => l.id === luggage)?.label ?? luggage;
}

export function luggageEmoji(luggage: LuggageType): string {
  return LUGGAGE_META.find((l) => l.id === luggage)?.emoji ?? "🧳";
}
