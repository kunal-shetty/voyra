/**
 * Runtime validation for model output.
 *
 * Even with JSON mode enabled, models drift: they emit a string where an array
 * belongs, use a category we never defined, or return `quantity: "5"`. We never
 * trust the response shape — it gets coerced here and anything unsalvageable is
 * dropped rather than crashing the checklist screen.
 */

import { CATEGORY_IDS, type CategoryId, type GeneratedItem, type GeneratedList } from "../types";

const VALID_CATEGORIES = new Set<string>(CATEGORY_IDS);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Coerce anything numeric-ish into a sane quantity: integer, >= 1, <= 99. */
function coerceQuantity(value: unknown): number {
  const n = typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(n)) return 1;
  return Math.min(99, Math.max(1, Math.round(n)));
}

function coerceString(value: unknown, max = 60): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

/** Accepts an array of strings, or arrays of {name} objects, or a lone string. */
function coerceStringList(value: unknown, max = 8): string[] {
  if (typeof value === "string") return [value.slice(0, 80)];
  if (!Array.isArray(value)) return [];

  const out: string[] = [];
  for (const entry of value) {
    if (typeof entry === "string") {
      const s = entry.trim();
      if (s) out.push(s.slice(0, 80));
      continue;
    }
    if (isRecord(entry)) {
      const s = coerceString(entry.name ?? entry.item ?? entry.text, 80);
      if (s) out.push(s);
    }
  }
  return out.slice(0, max);
}

function coerceItem(value: unknown, category: CategoryId): GeneratedItem | null {
  // Models occasionally return bare strings instead of objects.
  if (typeof value === "string") {
    const name = coerceString(value);
    return name ? { name, quantity: 1 } : null;
  }

  if (!isRecord(value)) return null;

  const name = coerceString(value.name ?? value.item);
  if (!name) return null;

  const reason = coerceString(value.reason ?? value.why, 140);

  return {
    name,
    quantity: coerceQuantity(value.quantity ?? value.qty ?? 1),
    essential: value.essential === true,
    ...(reason ? { reason } : {}),
    // `category` is carried by the parent bucket; kept off the item.
    ...(category ? {} : {}),
  };
}

/**
 * Normalize an unknown payload into a GeneratedList.
 * Returns null only when there is nothing usable at all.
 */
export function normalizeGeneratedList(raw: unknown): GeneratedList | null {
  if (!isRecord(raw)) return null;

  const categories: GeneratedList["categories"] = [];
  const rawCategories = raw.categories;

  if (Array.isArray(rawCategories)) {
    for (const entry of rawCategories) {
      if (!isRecord(entry)) continue;

      const categoryId = coerceString(entry.category ?? entry.id ?? entry.name, 40);
      if (!categoryId || !VALID_CATEGORIES.has(categoryId)) continue;

      const rawItems = Array.isArray(entry.items) ? entry.items : [];
      const items: GeneratedItem[] = [];
      for (const rawItem of rawItems) {
        const item = coerceItem(rawItem, categoryId as CategoryId);
        if (item) items.push(item);
      }

      if (items.length) {
        categories.push({ category: categoryId as CategoryId, items });
      }
    }
  }

  const totalItems = categories.reduce((n, c) => n + c.items.length, 0);
  if (totalItems === 0) return null;

  const title = coerceString(raw.title, 80) ?? "Your Packing List";
  const summary = coerceString(raw.summary, 240) ?? "";

  return {
    title,
    summary,
    categories,
    forgottenItems: coerceStringList(raw.forgottenItems ?? raw.forgotten_items ?? raw.dontForget, 6),
    tips: coerceStringList(raw.tips, 3),
  };
}

/** Best-effort JSON extraction: strips code fences and finds the outer object. */
export function extractJson(content: string): unknown {
  const trimmed = content.trim();

  // Happy path: the model obeyed and returned pure JSON.
  try {
    return JSON.parse(trimmed);
  } catch {
    // fall through
  }

  // Strip ```json fences if present.
  const fenced = trimmed.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try {
    return JSON.parse(fenced);
  } catch {
    // fall through
  }

  // Last resort: slice from the first { to the last }.
  const start = fenced.indexOf("{");
  const end = fenced.lastIndexOf("}");
  if (start !== -1 && end > start) {
    try {
      return JSON.parse(fenced.slice(start, end + 1));
    } catch {
      return null;
    }
  }

  return null;
}
