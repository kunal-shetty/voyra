"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SelectCardProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  emoji?: string;
  selected?: boolean;
  onClick?: () => void;
  /** Render a condensed horizontal layout for grid use. */
  compact?: boolean;
  className?: string;
}

/** The big "pick one" card used for luggage and trip style. */
export function SelectCard({
  title,
  description,
  icon,
  emoji,
  selected,
  onClick,
  compact,
  className,
}: SelectCardProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      className={cn(
        "focus-ring relative w-full overflow-hidden rounded-3xl p-4 text-left transition-colors duration-200",
        selected
          ? "border border-accent-500/60 bg-accent-500/12"
          : "glass hover:bg-white/[0.08]",
        compact ? "flex items-center gap-3" : "",
        className,
      )}
    >
      <div className={cn("flex items-center gap-3", compact ? "" : "mb-2")}>
        {(emoji || icon) && (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/8 text-lg">
            {emoji ?? icon}
          </span>
        )}
        <span className="font-semibold text-white">{title}</span>
      </div>

      {description ? (
        <p className="text-xs leading-relaxed text-white/55">{description}</p>
      ) : null}

      {selected ? (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-ink-1000"
        >
          <Check size={12} strokeWidth={3} />
        </motion.span>
      ) : null}
    </motion.button>
  );
}
