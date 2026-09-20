"use client";

import { cn } from "@/lib/utils";

export interface ChipProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

/** Selectable pill. Used for trip-style and preset choices. */
export function Chip({ label, selected, onClick, className }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "focus-ring rounded-full px-4 py-2 text-sm transition-all duration-200",
        selected
          ? "bg-accent-500 font-semibold text-ink-1000 shadow-[0_8px_24px_-10px_rgba(255,107,90,0.8)]"
          : "glass text-white/70 hover:bg-white/10 hover:text-white",
        className,
      )}
    >
      {label}
    </button>
  );
}
