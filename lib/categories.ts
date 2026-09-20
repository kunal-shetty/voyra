import type { CategoryId } from "./types";

/**
 * Presentation metadata for each category. The AI only ever returns the
 * `CategoryId`; everything visual lives here so the model can't produce
 * inconsistent labels or invent categories we can't render.
 */
export interface CategoryMeta {
  id: CategoryId;
  label: string;
  /** Lucide icon name, resolved in the checklist UI. */
  icon:
    | "Ticket"
    | "Shirt"
    | "Droplets"
    | "Plug"
    | "HeartPulse"
    | "FileText"
    | "Backpack"
    | "Baby";
  color: string;
  order: number;
}

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  documents: {
    id: "documents",
    label: "Documents",
    icon: "FileText",
    color: "#5ea9ff",
    order: 0,
  },
  essentials: {
    id: "essentials",
    label: "Essentials",
    icon: "Ticket",
    color: "#ff6b5a",
    order: 1,
  },
  clothing: {
    id: "clothing",
    label: "Clothing",
    icon: "Shirt",
    color: "#ffc247",
    order: 2,
  },
  toiletries: {
    id: "toiletries",
    label: "Toiletries",
    icon: "Droplets",
    color: "#43e0b0",
    order: 3,
  },
  electronics: {
    id: "electronics",
    label: "Electronics",
    icon: "Plug",
    color: "#8b7bff",
    order: 4,
  },
  health: {
    id: "health",
    label: "Health",
    icon: "HeartPulse",
    color: "#ff7ba8",
    order: 5,
  },
  gear: {
    id: "gear",
    label: "Gear",
    icon: "Backpack",
    color: "#5eead4",
    order: 6,
  },
  kids: {
    id: "kids",
    label: "Kids",
    icon: "Baby",
    color: "#ffd166",
    order: 7,
  },
};

export const CATEGORY_LIST: CategoryMeta[] = Object.values(CATEGORIES).sort(
  (a, b) => a.order - b.order,
);
