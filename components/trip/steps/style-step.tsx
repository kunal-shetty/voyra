"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { STYLE_META } from "@/lib/labels";
import type { TripDraft, TripStyle } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  draft: TripDraft;
  update: (patch: Partial<TripDraft>) => void;
}

/** Two-column grid; the selected tile lifts and takes the accent border. */
export function StyleStep({ draft, update }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {STYLE_META.map((style) => {
        const selected = draft.style === style.id;

        return (
          <motion.button
            key={style.id}
            type="button"
            onClick={() => update({ style: style.id as TripStyle })}
            aria-pressed={selected}
            whileTap={{ scale: 0.97 }}
            className={cn(
              "focus-ring relative flex flex-col items-start gap-1.5 rounded-3xl p-3.5 text-left transition-colors duration-200",
              selected
                ? "border border-accent-500/60 bg-accent-500/12"
                : "glass hover:bg-white/[0.08]",
            )}
          >
            <span className="text-2xl">{style.emoji}</span>
            <span className="text-sm font-semibold text-white">
              {style.label}
            </span>
            <span className="text-[11px] leading-snug text-white/45">
              {style.description}
            </span>

            {selected ? (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent-500 text-ink-1000"
              >
                <Check size={12} strokeWidth={3} />
              </motion.span>
            ) : null}
          </motion.button>
        );
      })}
    </div>
  );
}
