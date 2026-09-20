"use client";

import { CalendarDays } from "lucide-react";
import { Chip } from "@/components/ui/chip";
import type { TripDraft } from "@/lib/types";
import { addDays, formatLongDate, toISODate, tripLength } from "@/lib/utils";

interface Props {
  draft: TripDraft;
  update: (patch: Partial<TripDraft>) => void;
}

const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/** Presets land on exact nights so the day count is never off by one. */
const PRESETS = [
  { label: "Weekend", nights: 2 },
  { label: "1 week", nights: 6 },
  { label: "2 weeks", nights: 13 },
];

export function DatesStep({ draft, update }: Props) {
  const days = tripLength(draft.startDate, draft.endDate);

  const applyPreset = (nights: number) => {
    const start = draft.startDate ? new Date(`${draft.startDate}T00:00:00`) : today();
    const safeStart = Number.isNaN(start.getTime()) ? today() : start;
    update({
      startDate: toISODate(safeStart),
      endDate: toISODate(addDays(safeStart, nights)),
    });
  };

  const setStart = (value: string) => {
    if (!value) return;
    // Keep the duration rather than snapping the end date — less re-typing.
    const currentLength = Math.max(0, tripLength(draft.startDate, draft.endDate) - 1);
    update({
      startDate: value,
      endDate: toISODate(addDays(new Date(`${value}T00:00:00`), currentLength)),
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {PRESETS.map((p) => (
          <Chip
            key={p.label}
            label={p.label}
            onClick={() => applyPreset(p.nights)}
          />
        ))}
      </div>

      <DateField
        id="startDate"
        label="Leaving"
        value={draft.startDate}
        min={toISODate(today())}
        onChange={setStart}
      />

      <DateField
        id="endDate"
        label="Coming back"
        value={draft.endDate}
        min={draft.startDate}
        onChange={(value) => update({ endDate: value })}
      />

      <div className="glass mt-1 flex items-center gap-3 rounded-3xl p-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-500/15">
          <CalendarDays size={17} className="text-accent-400" />
        </span>
        <div>
          <p className="text-sm font-semibold text-white">
            {days} day{days === 1 ? "" : "s"}
            {days > 1 ? `, ${days - 1} night${days - 1 === 1 ? "" : "s"}` : ""}
          </p>
          <p className="text-xs text-white/45">
            {formatLongDate(draft.startDate)} → {formatLongDate(draft.endDate)}
          </p>
        </div>
      </div>
    </div>
  );
}

function DateField({
  id,
  label,
  value,
  min,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  min?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/45"
      >
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        className="glass focus-ring w-full rounded-3xl px-4 py-4 text-base font-medium text-white focus:border-accent-500/50 focus:outline-none"
      />
    </div>
  );
}
