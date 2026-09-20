"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Lightbulb,
  PartyPopper,
  Share2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { CategorySection } from "./category-section";
import { WeatherPanel } from "./weather-panel";
import { useStore } from "@/lib/store";
import { groupByCategory, progressOf } from "@/lib/trips";
import { describeTravelers, formatShortDate, tripLength } from "@/lib/utils";
import { luggageEmoji, luggageLabel, styleEmoji, styleLabel } from "@/lib/labels";

export function ChecklistView({ tripId }: { tripId: string }) {
  const hydrated = useStore((s) => s.hydrated);
  const trip = useStore((s) => s.trips.find((t) => t.id === tripId));
  const toggleItem = useStore((s) => s.toggleItem);
  const setAllChecked = useStore((s) => s.setAllChecked);

  const [showShareNote, setShowShareNote] = useState(false);

  const progress = useMemo(() => progressOf(trip?.items ?? []), [trip?.items]);
  const groups = useMemo(() => groupByCategory(trip?.items ?? []), [trip?.items]);

  const essentialsLeft = useMemo(
    () => (trip?.items ?? []).filter((i) => i.essential && !i.checked),
    [trip?.items],
  );

  /* ------------------------- loading / not found ------------------------ */

  if (!hydrated) {
    return (
      <div className="mx-auto w-full max-w-md px-5 pt-safe">
        <div className="mb-6 mt-4 h-9 w-9 animate-pulse rounded-xl bg-white/8" />
        <div className="h-40 animate-pulse rounded-3xl bg-white/5" />
        <div className="mt-3 h-24 animate-pulse rounded-3xl bg-white/5" />
        <div className="mt-3 h-56 animate-pulse rounded-3xl bg-white/5" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center px-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/8">
          <AlertTriangle size={22} className="text-white/50" />
        </span>
        <h1 className="mt-5 text-lg font-semibold text-white">
          That trip isn&apos;t here
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-white/50">
          It may have been deleted, or it was saved on a different device.
        </p>
        <Link href="/trip/setup" className="mt-6 w-full max-w-xs">
          <Button fullWidth>
            <Sparkles size={17} />
            Plan a new trip
          </Button>
        </Link>
        <Link href="/trips" className="mt-3">
          <Button variant="ghost" size="sm">
            <ArrowLeft size={15} />
            Back to trips
          </Button>
        </Link>
      </div>
    );
  }

  const days = tripLength(trip.startDate, trip.endDate);
  const complete = progress.total > 0 && progress.packed === progress.total;
  const remaining = progress.total - progress.packed;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col pb-32 pt-safe">
      {/* Top bar */}
      <header className="flex items-center gap-3 px-5 pb-2 pt-3">
        <Link
          href="/trips"
          aria-label="Back to trips"
          className="focus-ring flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/8 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
        >
          <ArrowLeft size={17} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold text-white">
            {trip.title}
          </h1>
          <p className="truncate text-[11px] text-white/45">
            {formatShortDate(trip.startDate)} → {formatShortDate(trip.endDate)} ·{" "}
            {days} day{days === 1 ? "" : "s"}
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-3 px-5 pt-3">
        {/* Progress hero */}
        <section className="glass-strong relative overflow-hidden rounded-4xl p-5">
          <div className="flex items-center gap-5">
            <ProgressRing
              percent={progress.percent}
              label={complete ? "✓" : `${progress.percent}%`}
              sublabel={complete ? "packed" : "ready"}
            />
            <div className="min-w-0 flex-1">
              <p className="text-2xl font-bold tabular-nums text-white">
                {progress.packed}
                <span className="text-base font-medium text-white/40">
                  {" "}
                  / {progress.total}
                </span>
              </p>
              <p className="text-xs text-white/50">items packed</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <Tag>{luggageEmoji(trip.luggage)} {luggageLabel(trip.luggage)}</Tag>
                <Tag>{styleEmoji(trip.style)} {styleLabel(trip.style)}</Tag>
                <Tag>👥 {describeTravelers(trip.travelers)}</Tag>
              </div>
            </div>
          </div>

          {trip.summary ? (
            <p className="mt-4 border-t border-white/8 pt-3 text-xs leading-relaxed text-white/50">
              {trip.summary}
            </p>
          ) : null}
        </section>

        {/* Completion celebration */}
        <AnimatePresence>
          {complete ? (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex items-center gap-3 rounded-3xl border border-mint-400/30 bg-mint-400/10 p-4"
            >
              <PartyPopper size={20} className="shrink-0 text-mint-400" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">
                  Everything&apos;s packed
                </p>
                <p className="text-xs text-white/55">
                  Go enjoy {trip.destination}.
                </p>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Weather */}
        {trip.weather ? <WeatherPanel weather={trip.weather} /> : null}

        {/* Essentials still unchecked */}
        <AnimatePresence>
          {essentialsLeft.length > 0 ? (
            <motion.section
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-3xl border border-accent-500/30 bg-accent-500/8 p-4"
            >
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-300">
                <AlertTriangle size={13} />
                Don&apos;t leave without
              </h2>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {essentialsLeft.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-full bg-white/8 px-2.5 py-1 text-xs font-medium text-white/80"
                  >
                    {item.name}
                  </li>
                ))}
              </ul>
            </motion.section>
          ) : null}
        </AnimatePresence>

        {/* Commonly forgotten */}
        {trip.forgottenItems.length > 0 && !complete ? (
          <section className="glass rounded-3xl p-4">
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/45">
              <AlertTriangle size={13} className="text-amber-400" />
              Most commonly forgotten
            </h2>
            <ul className="mt-2.5 flex flex-col gap-1.5">
              {trip.forgottenItems.map((item) => (
                <li key={item} className="flex gap-2 text-xs text-white/60">
                  <span className="text-amber-400">•</span>
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {/* Categories */}
        <div className="flex flex-col gap-3 pt-1">
          {groups.map((group) => (
            <CategorySection
              key={group.category}
              group={group}
              onToggleItem={(itemId) => toggleItem(trip.id, itemId)}
            />
          ))}

          {groups.length === 0 ? (
            <p className="glass rounded-3xl p-6 text-center text-sm text-white/50">
              This list came back empty. Try regenerating with a different
              destination.
            </p>
          ) : null}
        </div>

        {/* Tips */}
        {trip.tips.length > 0 ? (
          <section className="glass rounded-3xl p-4">
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/45">
              <Lightbulb size={13} className="text-flight-400" />
              Packing tips
            </h2>
            <ul className="mt-2.5 flex flex-col gap-2">
              {trip.tips.map((tip) => (
                <li
                  key={tip}
                  className="text-xs leading-relaxed text-white/60"
                >
                  {tip}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {/* Sticky action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center pb-safe">
        <div className="mx-3 mb-2 flex w-full max-w-md items-center gap-3 rounded-3xl glass-strong p-2.5">
          <div className="min-w-0 flex-1 pl-1.5">
            <p className="text-sm font-semibold text-white">
              {complete ? "All packed" : `${remaining} left to pack`}
            </p>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
              <motion.div
                animate={{ width: `${progress.percent}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 24 }}
                className="h-full rounded-full bg-gradient-to-r from-accent-500 to-flight-400"
              />
            </div>
          </div>

          {complete ? (
            <Button
              size="sm"
              onClick={() => setShowShareNote((v) => !v)}
              className="shrink-0"
            >
              <Share2 size={15} />
              Share
            </Button>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setAllChecked(trip.id, true)}
              className="shrink-0"
            >
              <Check size={15} />
              Mark all
            </Button>
          )}
        </div>
      </div>

      {/* Share card placeholder until the export feature lands */}
      <AnimatePresence>
        {showShareNote ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowShareNote(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-ink-1000/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: 40 }}
              animate={{ y: 0 }}
              exit={{ y: 40 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong w-full max-w-md rounded-4xl p-5"
            >
              <h2 className="text-base font-semibold text-white">
                Share card
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/55">
                A 9:16 story card with your destination, packed count and
                weather is next on the list. For now, share your list as text.
              </p>
              <div className="mt-4 flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowShareNote(false)}
                  className="flex-1"
                >
                  Close
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    void copyListAsText(trip.title, trip.items);
                    setShowShareNote(false);
                  }}
                >
                  <Share2 size={15} />
                  Copy as text
                </Button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/** Small metadata pill used in the progress hero. */
function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-white/8 px-2 py-0.5 text-[11px] font-medium text-white/65">
      {children}
    </span>
  );
}

/** Clipboard fallback so "Share" does something real today. */
async function copyListAsText(
  title: string,
  items: { name: string; quantity: number; checked: boolean }[],
) {
  const lines = items.map(
    (i) => `${i.checked ? "✓" : "•"} ${i.name}${i.quantity > 1 ? ` ×${i.quantity}` : ""}`,
  );
  const text = `${title}\n\n${lines.join("\n")}`;

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Clipboard is unavailable in some WebView configurations; ignore.
  }
}
