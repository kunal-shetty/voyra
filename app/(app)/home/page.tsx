"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  Plus,
  Sparkles,
} from "lucide-react";
import { PilotMark } from "@/components/common/pilot-mark";
import { Button } from "@/components/ui/button";
import { ProgressRing } from "@/components/ui/progress-ring";
import { useStore } from "@/lib/store";
import { nextTrip, progressOf, sortTrips } from "@/lib/trips";
import {
  formatShortDate,
  relativeDays,
  tripLength,
} from "@/lib/utils";
import { styleEmoji } from "@/lib/labels";

export default function HomePage() {
  const hydrated = useStore((s) => s.hydrated);
  const trips = useStore((s) => s.trips);

  const hero = nextTrip(trips);
  const recent = sortTrips(trips).slice(0, 3);
  const greeting = greetingFor(new Date());

  if (!hydrated) {
    return (
      <div className="pt-6">
        <div className="h-10 w-40 animate-pulse rounded-2xl bg-white/5" />
        <div className="mt-6 h-52 animate-pulse rounded-4xl bg-white/5" />
        <div className="mt-3 h-24 animate-pulse rounded-3xl bg-white/5" />
      </div>
    );
  }

  return (
    <div className="pt-4">
      {/* Greeting */}
      <header className="flex items-center gap-3">
        <PilotMark size={38} />
        <div className="flex-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-white/40">
            {greeting}
          </p>
          <h1 className="text-lg font-bold tracking-tight text-white">
            {hero ? "Ready to pack?" : "Let's plan a trip"}
          </h1>
        </div>
      </header>

      {/* Next trip hero */}
      {hero ? (
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="glass-strong relative mt-5 overflow-hidden rounded-4xl p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-500/15 px-2.5 py-1 text-[11px] font-semibold text-accent-300">
                <CalendarClock size={11} />
                {relativeDays(hero.startDate)}
              </span>
              <h2 className="mt-2.5 truncate text-2xl font-bold tracking-tight text-white">
                {hero.destination}
              </h2>
              <p className="mt-1 text-xs text-white/50">
                {formatShortDate(hero.startDate)} → {formatShortDate(hero.endDate)}{" "}
                · {tripLength(hero.startDate, hero.endDate)} days
              </p>
            </div>
            <span className="text-3xl">{styleEmoji(hero.style)}</span>
          </div>

          <div className="mt-5 flex items-center gap-5">
            <ProgressRing
              percent={progressOf(hero.items).percent}
              size={84}
              stroke={7}
            />
            <div className="flex-1">
              <p className="text-sm text-white/55">
                {progressOf(hero.items).packed} of {progressOf(hero.items).total}{" "}
                items packed
              </p>
              <Link href={`/checklist/${hero.id}`} className="mt-3 block">
                <Button size="sm" fullWidth>
                  Open checklist
                  <ArrowRight size={15} />
                </Button>
              </Link>
            </div>
          </div>
        </motion.section>
      ) : (
        <section className="glass mt-5 rounded-4xl p-6 text-center">
          <span className="text-3xl">🧳</span>
          <h2 className="mt-3 text-lg font-semibold text-white">
            No trips yet
          </h2>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/50">
            Answer five questions and we&apos;ll build a packing list sized to
            your destination and dates.
          </p>
          <Link href="/trip/setup" className="mt-5 block">
            <Button fullWidth>
              <Sparkles size={17} />
              Plan my first trip
            </Button>
          </Link>
        </section>
      )}

      {/* New trip shortcut */}
      {hero ? (
        <Link href="/trip/setup" className="mt-3 block">
          <Button variant="secondary" fullWidth size="lg">
            <Plus size={17} />
            Plan another trip
          </Button>
        </Link>
      ) : null}

      {/* Recent trips */}
      {recent.length > 1 ? (
        <section className="mt-7">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-sm font-semibold text-white">Your trips</h2>
            <Link
              href="/trips"
              className="text-xs font-medium text-accent-400 hover:text-accent-300"
            >
              See all
            </Link>
          </div>

          <ul className="flex flex-col gap-2.5">
            {recent.map((trip) => {
              const p = progressOf(trip.items);
              return (
                <li key={trip.id}>
                  <Link
                    href={`/checklist/${trip.id}`}
                    className="focus-ring glass flex items-center gap-3.5 rounded-3xl p-3.5 transition-colors hover:bg-white/[0.08]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/8 text-lg">
                      {styleEmoji(trip.style)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">
                        {trip.destination}
                      </span>
                      <span className="block text-[11px] text-white/45">
                        {relativeDays(trip.startDate)} · {p.packed}/{p.total}{" "}
                        packed
                      </span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-white/50">
                      {p.percent}%
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function greetingFor(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
