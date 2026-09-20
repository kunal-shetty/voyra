/**
 * Glue between the AI contract (`GeneratedList`) and the persisted app model
 * (`Trip`). Everything that needs an id, a default, or a sort order happens
 * here so the AI layer stays pure.
 */

import { CATEGORIES } from "./categories";
import type {
  CategoryId,
  ChecklistProgress,
  GeneratedList,
  PackingItem,
  Trip,
  TripDraft,
  WeatherSummary,
} from "./types";
import { uid } from "./utils";

/** Turn a generated list into a persistable trip with stable item ids. */
export function toTrip(
  list: GeneratedList,
  draft: TripDraft,
  weather?: WeatherSummary | null,
): Trip {
  const now = new Date().toISOString();

  const items: PackingItem[] = list.categories.flatMap((group) =>
    group.items.map((item) => ({
      id: uid("item"),
      name: item.name,
      quantity: item.quantity,
      category: group.category,
      checked: false,
      essential: Boolean(item.essential),
      ...(item.reason ? { reason: item.reason } : {}),
    })),
  );

  return {
    ...draft,
    id: uid("trip"),
    createdAt: now,
    updatedAt: now,
    title: list.title,
    summary: list.summary,
    items,
    forgottenItems: list.forgottenItems ?? [],
    tips: list.tips ?? [],
    ...(weather ? { weather } : {}),
  };
}

/** An empty trip, used when the generator is unavailable entirely. */
export function emptyTrip(draft: TripDraft): Trip {
  const now = new Date().toISOString();
  return {
    ...draft,
    id: uid("trip"),
    createdAt: now,
    updatedAt: now,
    title: `${draft.destination} • Packing List`,
    summary: "",
    items: [],
    forgottenItems: [],
    tips: [],
  };
}

export function progressOf(items: PackingItem[]): ChecklistProgress {
  const total = items.length;
  const packed = items.reduce((n, item) => (item.checked ? n + 1 : n), 0);
  return {
    packed,
    total,
    percent: total === 0 ? 0 : Math.round((packed / total) * 100),
  };
}

export interface CategoryGroup {
  category: CategoryId;
  label: string;
  color: string;
  icon: string;
  items: PackingItem[];
  packed: number;
  total: number;
}

/** Group items by category, in the display order defined in categories.ts. */
export function groupByCategory(items: PackingItem[]): CategoryGroup[] {
  const buckets = new Map<CategoryId, PackingItem[]>();

  for (const item of items) {
    const bucket = buckets.get(item.category) ?? [];
    bucket.push(item);
    buckets.set(item.category, bucket);
  }

  return [...buckets.entries()]
    .map(([category, groupItems]) => {
      const meta = CATEGORIES[category];
      return {
        category,
        label: meta.label,
        color: meta.color,
        icon: meta.icon,
        items: groupItems,
        packed: groupItems.filter((i) => i.checked).length,
        total: groupItems.length,
      };
    })
    .sort((a, b) => CATEGORIES[a.category].order - CATEGORIES[b.category].order);
}

/** Sorted by "do not forget this", then alphabetically. */
export function essentialsOf(items: PackingItem[]): PackingItem[] {
  return items
    .filter((i) => i.essential && !i.checked)
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Newest trip first. */
export function sortTrips(trips: Trip[]): Trip[] {
  return [...trips].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** The soonest upcoming trip, or the most recent past one. */
export function nextTrip(trips: Trip[]): Trip | null {
  if (!trips.length) return null;
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = trips
    .filter((t) => t.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  return upcoming[0] ?? sortTrips(trips)[0];
}
