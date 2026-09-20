import {
  Baby,
  Backpack,
  Droplets,
  FileText,
  HeartPulse,
  Plug,
  Shirt,
  Ticket,
} from "lucide-react";
import type { CategoryMeta } from "@/lib/categories";

const ICONS: Record<CategoryMeta["icon"], typeof Ticket> = {
  Ticket,
  Shirt,
  Droplets,
  Plug,
  HeartPulse,
  FileText,
  Backpack,
  Baby,
};

/**
 * The AI only ever returns a category id, and `categories.ts` holds the icon
 * name as a string. This is the single place that turns that string into a
 * component, so an unknown name can't crash the list.
 */
export function CategoryIcon({
  name,
  size = 16,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const Icon = ICONS[name as CategoryMeta["icon"]] ?? Ticket;
  return <Icon size={size} className={className} />;
}
