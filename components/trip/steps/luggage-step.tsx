"use client";

import { SelectCard } from "@/components/ui/select-card";
import { LUGGAGE_META } from "@/lib/labels";
import type { LuggageType, TripDraft } from "@/lib/types";

interface Props {
  draft: TripDraft;
  update: (patch: Partial<TripDraft>) => void;
}

/**
 * Luggage drives real constraints downstream — carry-on forces travel-size
 * liquids and a clear bag into the generated list, so this is worth asking.
 */
export function LuggageStep({ draft, update }: Props) {
  return (
    <div className="flex flex-col gap-3">
      {LUGGAGE_META.map((option) => (
        <SelectCard
          key={option.id}
          emoji={option.emoji}
          title={option.label}
          description={option.description}
          selected={draft.luggage === option.id}
          onClick={() => update({ luggage: option.id as LuggageType })}
        />
      ))}
    </div>
  );
}
