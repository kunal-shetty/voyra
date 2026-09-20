"use client";

import { motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import type { TripDraft, Travelers } from "@/lib/types";
import { clamp } from "@/lib/utils";

interface Props {
  draft: TripDraft;
  update: (patch: Partial<TripDraft>) => void;
}

interface Row {
  key: keyof Travelers;
  label: string;
  hint: string;
  emoji: string;
  max: number;
}

const ROWS: Row[] = [
  { key: "adults", label: "Adults", hint: "12 and over", emoji: "🧑", max: 12 },
  { key: "kids", label: "Kids", hint: "2 to 11", emoji: "🧒", max: 12 },
  { key: "babies", label: "Babies", hint: "Under 2", emoji: "👶", max: 6 },
];

/**
 * Entirely tap-driven — no keyboard, per the design doc. Steppers also make
 * the "one question per screen" pacing feel deliberate.
 */
export function TravelersStep({ draft, update }: Props) {
  const setCount = (key: keyof Travelers, delta: number) => {
    const next = clamp(draft.travelers[key] + delta, 0, ROWS.find((r) => r.key === key)!.max);
    update({ travelers: { ...draft.travelers, [key]: next } });
  };

  return (
    <div className="flex flex-col gap-3">
      {ROWS.map((row) => {
        const value = draft.travelers[row.key];
        return (
          <div
            key={row.key}
            className="glass flex items-center justify-between rounded-3xl p-4"
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/8 text-xl">
                {row.emoji}
              </span>
              <div>
                <p className="font-semibold text-white">{row.label}</p>
                <p className="text-xs text-white/45">{row.hint}</p>
              </div>
            </div>

            <Stepper
              value={value}
              onDecrement={() => setCount(row.key, -1)}
              onIncrement={() => setCount(row.key, 1)}
              label={row.label}
            />
          </div>
        );
      })}

      {draft.travelers.babies > 0 ? (
        <p className="mt-1 px-1 text-xs leading-relaxed text-white/45">
          We&apos;ll add nappies, formula and spare onesies for the babies.
        </p>
      ) : null}
    </div>
  );
}

function Stepper({
  value,
  onDecrement,
  onIncrement,
  label,
}: {
  value: number;
  onDecrement: () => void;
  onIncrement: () => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <StepButton
        onClick={onDecrement}
        disabled={value === 0}
        aria-label={`Remove one ${label}`}
      >
        <Minus size={16} strokeWidth={2.6} />
      </StepButton>

      <div className="w-9 text-center">
        <motion.span
          key={value}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 28 }}
          className="inline-block text-xl font-bold tabular-nums text-white"
        >
          {value}
        </motion.span>
      </div>

      <StepButton onClick={onIncrement} aria-label={`Add one ${label}`}>
        <Plus size={16} strokeWidth={2.6} />
      </StepButton>
    </div>
  );
}

function StepButton({
  children,
  onClick,
  disabled,
  ...rest
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
} & React.AriaAttributes) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.9 }}
      className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-white/18 disabled:opacity-30"
      {...rest}
    >
      {children}
    </motion.button>
  );
}
