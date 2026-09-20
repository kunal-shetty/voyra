"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Search } from "lucide-react";
import { searchDestinations } from "../destinations";
import type { TripDraft } from "@/lib/types";

interface Props {
  draft: TripDraft;
  update: (patch: Partial<TripDraft>) => void;
  onEnter: () => void;
}

/**
 * The only step that needs a keyboard, per the design doc. Suggestions come
 * from a local list, so this still works with no connection.
 */
export function DestinationStep({ draft, update, onEnter }: Props) {
  const [focused, setFocused] = useState(false);

  // Don't show suggestions once the typed value exactly matches a pick.
  const suggestions = useMemo(() => {
    const q = draft.destination.trim();
    if (!q) return [];
    return searchDestinations(q).filter(
      (d) => `${d.city}, ${d.country}`.toLowerCase() !== q.toLowerCase(),
    );
  }, [draft.destination]);

  const showSuggestions = focused && suggestions.length > 0;

  return (
    <div className="flex flex-col">
      <label htmlFor="destination" className="sr-only">
        Destination
      </label>

      <div className="glass flex items-center gap-3 rounded-3xl px-4 py-4 focus-within:border-accent-500/50">
        <Search size={18} className="shrink-0 text-white/40" />
        <input
          id="destination"
          type="text"
          value={draft.destination}
          onChange={(e) => update({ destination: e.target.value })}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft.destination.trim()) onEnter();
          }}
          placeholder="Tokyo, Lisbon, Reykjavik…"
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="next"
          maxLength={80}
          className="w-full bg-transparent text-lg font-medium text-white placeholder:text-white/30 focus:outline-none"
        />
      </div>

      <motion.ul
        initial={false}
        animate={{ height: showSuggestions ? "auto" : 0, opacity: showSuggestions ? 1 : 0 }}
        className="mt-2 overflow-hidden"
      >
        {showSuggestions
          ? suggestions.map((d) => (
              <li key={`${d.city}-${d.country}`}>
                <button
                  type="button"
                  // onMouseDown fires before the input's blur, so the tap lands.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    update({ destination: `${d.city}, ${d.country}` });
                    setFocused(false);
                  }}
                  className="focus-ring flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors hover:bg-white/8"
                >
                  <MapPin size={15} className="shrink-0 text-accent-400" />
                  <span className="text-sm font-medium text-white">{d.city}</span>
                  <span className="text-xs text-white/40">{d.country}</span>
                </button>
              </li>
            ))
          : null}
      </motion.ul>

      {!draft.destination.trim() ? (
        <p className="mt-4 text-xs leading-relaxed text-white/40">
          Tip: the more specific the city, the more accurate the weather and
          packing advice.
        </p>
      ) : null}
    </div>
  );
}
