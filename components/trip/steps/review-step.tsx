"use client";

import { CalendarDays, Luggage, MapPin, Users } from "lucide-react";
import { luggageLabel, styleEmoji, styleLabel } from "@/lib/labels";
import type { TripDraft } from "@/lib/types";
import { describeTravelers, formatLongDate, tripLength } from "@/lib/utils";

interface Props {
  draft: TripDraft;
  /** Jump back to a step so the user can change that one answer. */
  onEdit: (stepIndex: number) => void;
}

/**
 * Lets the user correct a single answer without walking back through the
 * whole wizard, and doubles as a confidence check before spending an AI call.
 */
export function ReviewStep({ draft, onEdit }: Props) {
  const days = tripLength(draft.startDate, draft.endDate);

  const rows = [
    {
      icon: MapPin,
      label: "Destination",
      value: draft.destination || "Not set",
      step: 0,
    },
    {
      icon: CalendarDays,
      label: "Dates",
      value: `${formatLongDate(draft.startDate)} · ${days} day${days === 1 ? "" : "s"}`,
      step: 1,
    },
    {
      icon: Users,
      label: "Travellers",
      value: describeTravelers(draft.travelers),
      step: 2,
    },
    {
      icon: Luggage,
      label: "Luggage",
      value: luggageLabel(draft.luggage),
      step: 3,
    },
  ];

  return (
    <div className="flex flex-col gap-2.5">
      {rows.map(({ icon: Icon, label, value, step }) => (
        <button
          key={label}
          type="button"
          onClick={() => onEdit(step)}
          className="focus-ring glass flex items-center gap-3.5 rounded-3xl p-4 text-left transition-colors hover:bg-white/[0.08]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/8">
            <Icon size={17} className="text-accent-400" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-medium uppercase tracking-wider text-white/40">
              {label}
            </span>
            <span className="block truncate text-sm font-semibold text-white">
              {value}
            </span>
          </span>
          <span className="text-xs text-white/35">Edit</span>
        </button>
      ))}

      <div className="glass mt-1 flex items-center gap-3.5 rounded-3xl p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/8 text-lg">
          {styleEmoji(draft.style)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-white/40">
            Trip style
          </p>
          <p className="text-sm font-semibold text-white">
            {styleLabel(draft.style)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onEdit(4)}
          className="focus-ring rounded-lg px-2 text-xs text-white/35"
        >
          Edit
        </button>
      </div>
    </div>
  );
}
