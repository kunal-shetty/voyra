"use client";

import { motion } from "framer-motion";
import { AlertCircle, Check } from "lucide-react";
import type { PackingItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  item: PackingItem;
  onToggle: () => void;
}

/**
 * A single checklist line. The "pop" on the checkbox is the whole reason this
 * screen feels good to use — spring rather than ease so it overshoots slightly.
 */
export function ItemRow({ item, onToggle }: Props) {
  return (
    <motion.li
      layout
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
      className="group"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={item.checked}
        className="focus-ring flex w-full items-start gap-3.5 rounded-2xl px-2 py-3 text-left transition-colors hover:bg-white/[0.05]"
      >
        {/* Checkbox */}
        <motion.span
          animate={
            item.checked
              ? { backgroundColor: "var(--color-accent-500)", borderColor: "var(--color-accent-500)" }
              : { backgroundColor: "rgba(255,255,255,0)", borderColor: "rgba(255,255,255,0.28)" }
          }
          transition={{ duration: 0.18 }}
          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2"
        >
          {item.checked ? (
            <motion.span
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 620, damping: 22 }}
            >
              <Check size={14} strokeWidth={3.4} className="text-ink-1000" />
            </motion.span>
          ) : null}
        </motion.span>

        {/* Text */}
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span
              className={cn(
                "text-[15px] font-medium transition-all duration-200",
                item.checked
                  ? "text-white/35 line-through"
                  : "text-white",
              )}
            >
              {item.name}
            </span>

            {item.essential && !item.checked ? (
              <AlertCircle
                size={13}
                className="shrink-0 text-accent-400"
                aria-label="Often forgotten"
              />
            ) : null}
          </span>

          {item.reason && !item.checked ? (
            <span className="mt-0.5 block text-xs leading-snug text-white/40">
              {item.reason}
            </span>
          ) : null}
        </span>

        {/* Quantity */}
        {item.quantity > 1 ? (
          <span
            className={cn(
              "mt-0.5 shrink-0 rounded-lg px-2 py-0.5 text-xs font-semibold tabular-nums transition-colors",
              item.checked
                ? "bg-white/5 text-white/30"
                : "bg-white/10 text-white/70",
            )}
          >
            ×{item.quantity}
          </span>
        ) : null}
      </button>
    </motion.li>
  );
}
