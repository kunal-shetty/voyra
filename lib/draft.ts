/**
 * Validation for the only user-controlled payload that reaches the AI: the
 * trip draft. Anything arriving over HTTP is untrusted, including from our own
 * client, so we normalize rather than trust.
 */

import {
  LUGGAGE_TYPES,
  TRIP_STYLES,
  type LuggageType,
  type TripDraft,
  type TripStyle,
} from "./types";
import { clamp, tripLength } from "./utils";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export const MAX_DESTINATION_LENGTH = 80;
export const MAX_TRIP_DAYS = 90;

export interface DraftParseSuccess {
  ok: true;
  draft: TripDraft;
}

export interface DraftParseFailure {
  ok: false;
  error: string;
}

export type DraftParseResult = DraftParseSuccess | DraftParseFailure;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function wholeNumber(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n)) return fallback;
  return clamp(Math.round(n), min, max);
}

export function parseDraft(raw: unknown): DraftParseResult {
  if (!isRecord(raw)) return { ok: false, error: "Request body must be an object" };

  const destination =
    typeof raw.destination === "string" ? raw.destination.trim() : "";

  if (!destination) {
    return { ok: false, error: "Destination is required" };
  }
  if (destination.length > MAX_DESTINATION_LENGTH) {
    return {
      ok: false,
      error: `Destination must be under ${MAX_DESTINATION_LENGTH} characters`,
    };
  }

  const startDate = typeof raw.startDate === "string" ? raw.startDate : "";
  const endDate = typeof raw.endDate === "string" ? raw.endDate : "";

  if (!ISO_DATE.test(startDate) || !ISO_DATE.test(endDate)) {
    return { ok: false, error: "Dates must be formatted as yyyy-mm-dd" };
  }
  if (Number.isNaN(new Date(`${startDate}T00:00:00Z`).getTime())) {
    return { ok: false, error: "Start date is not a real date" };
  }
  if (Number.isNaN(new Date(`${endDate}T00:00:00Z`).getTime())) {
    return { ok: false, error: "End date is not a real date" };
  }
  if (endDate < startDate) {
    return { ok: false, error: "End date cannot be before the start date" };
  }
  if (tripLength(startDate, endDate) > MAX_TRIP_DAYS) {
    return { ok: false, error: `Trips longer than ${MAX_TRIP_DAYS} days aren't supported` };
  }

  const rawTravelers = isRecord(raw.travelers) ? raw.travelers : {};
  const adults = wholeNumber(rawTravelers.adults, 1, 0, 12);
  const kids = wholeNumber(rawTravelers.kids, 0, 0, 12);
  const babies = wholeNumber(rawTravelers.babies, 0, 0, 6);

  if (adults + kids + babies === 0) {
    return { ok: false, error: "Add at least one traveller" };
  }
  if (adults === 0 && babies === 0 && kids === 0) {
    return { ok: false, error: "Add at least one adult" };
  }

  const luggage: LuggageType = LUGGAGE_TYPES.includes(raw.luggage as LuggageType)
    ? (raw.luggage as LuggageType)
    : "carry-on";

  const style: TripStyle = TRIP_STYLES.includes(raw.style as TripStyle)
    ? (raw.style as TripStyle)
    : "vacation";

  return {
    ok: true,
    draft: {
      destination,
      startDate,
      endDate,
      travelers: { adults, kids, babies },
      luggage,
      style,
    },
  };
}
