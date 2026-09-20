import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge conditional class names, letting later Tailwind classes win. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Crypto-backed id with a fallback for non-secure contexts. */
export function uid(prefix = ""): string {
  const raw =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);
  return prefix ? `${prefix}_${raw}` : raw;
}

/** Whole days between two ISO dates, inclusive of the start day, min 1. */
export function tripLength(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const ms = end.getTime() - start.getTime();
  return Math.max(1, Math.round(ms / 86_400_000) + 1);
}

/** yyyy-mm-dd for a Date, using local time (not UTC, which shifts the day). */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** "2026-03-14" -> "Sat, 14 Mar" */
export function formatShortDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/** "2026-03-14" -> "14 Mar 2026" */
export function formatLongDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Human relative time, e.g. "in 3 days" / "2 days ago". */
export function relativeDays(iso: string): string {
  const target = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(target.getTime())) return "";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round(
    (target.getTime() - today.getTime()) / 86_400_000,
  );
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff > 1 && diff < 30) return `in ${diff} days`;
  if (diff < 0 && diff > -30) return `${Math.abs(diff)} days ago`;
  return formatLongDate(iso);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** "3 adults, 1 kid" — for compact display of a traveler mix. */
export function describeTravelers(t: {
  adults: number;
  kids: number;
  babies: number;
}): string {
  const parts: string[] = [];
  if (t.adults) parts.push(`${t.adults} adult${t.adults > 1 ? "s" : ""}`);
  if (t.kids) parts.push(`${t.kids} kid${t.kids > 1 ? "s" : ""}`);
  if (t.babies) parts.push(`${t.babies} bab${t.babies > 1 ? "ies" : "y"}`);
  return parts.length ? parts.join(", ") : "No travelers";
}

export function totalTravelers(t: {
  adults: number;
  kids: number;
  babies: number;
}): number {
  return t.adults + t.kids + t.babies;
}
