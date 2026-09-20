"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { progressOf, sortTrips } from "@/lib/trips";
import { formatShortDate, relativeDays, tripLength } from "@/lib/utils";
import { styleEmoji, styleLabel } from "@/lib/labels";

export default function TripsPage() {
  const hydrated = useStore((s) => s.hydrated);
  const trips = useStore((s) => s.trips);
  const removeTrip = useStore((s) => s.removeTrip);

  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  if (!hydrated) {
    return (
      <div className="pt-6">
        <div className="h-8 w-32 animate-pulse rounded-xl bg-white/5" />
        <div className="mt-5 flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-4xl bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  const sorted = sortTrips(trips);

  return (
    <div className="pt-5">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Your trips
          </h1>
          <p className="mt-0.5 text-xs text-white/45">
            {sorted.length} saved on this device
          </p>
        </div>
        <Link href="/trip/setup">
          <Button size="sm">
            <Plus size={16} />
            New
          </Button>
        </Link>
      </header>

      {sorted.length === 0 ? (
        <section className="glass mt-6 rounded-4xl p-6 text-center">
          <span className="text-3xl">🗺️</span>
          <h2 className="mt-3 text-base font-semibold text-white">
            Nothing saved yet
          </h2>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/50">
            Lists you generate are stored here and stay readable offline.
          </p>
          <Link href="/trip/setup" className="mt-5 block">
            <Button fullWidth>
              <Sparkles size={17} />
              Plan a trip
            </Button>
          </Link>
        </section>
      ) : (
        <ul className="mt-5 flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {sorted.map((trip) => {
              const p = progressOf(trip.items);
              const confirming = pendingDelete === trip.id;

              return (
                <motion.li
                  key={trip.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.22 }}
                  className="glass overflow-hidden rounded-4xl"
                >
                  <Link
                    href={`/checklist/${trip.id}`}
                    className="focus-ring block p-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/8 text-xl">
                        {styleEmoji(trip.style)}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h2 className="truncate text-base font-semibold text-white">
                          {trip.destination}
                        </h2>
                        <p className="mt-0.5 truncate text-[11px] text-white/45">
                          {formatShortDate(trip.startDate)} →{" "}
                          {formatShortDate(trip.endDate)} ·{" "}
                          {tripLength(trip.startDate, trip.endDate)} days ·{" "}
                          {styleLabel(trip.style)}
                        </p>

                        <div className="mt-2.5 flex items-center gap-2.5">
                          <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-accent-500 to-flight-400 transition-[width] duration-300"
                              style={{ width: `${p.percent}%` }}
                            />
                          </div>
                          <span className="shrink-0 text-[11px] font-semibold tabular-nums text-white/50">
                            {p.packed}/{p.total}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>

                  <div className="flex items-center justify-between border-t border-white/8 px-4 py-2.5">
                    <span className="text-[11px] text-white/40">
                      {relativeDays(trip.startDate)}
                    </span>

                    {confirming ? (
                      <span className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPendingDelete(null)}
                          className="focus-ring rounded-lg px-2 py-1 text-xs text-white/50"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            void removeTrip(trip.id);
                            setPendingDelete(null);
                          }}
                          className="focus-ring rounded-lg bg-red-500/20 px-2.5 py-1 text-xs font-semibold text-red-300"
                        >
                          Delete
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingDelete(trip.id)}
                        aria-label={`Delete trip to ${trip.destination}`}
                        className="focus-ring rounded-lg p-1.5 text-white/30 transition-colors hover:text-red-300"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
