"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { addDays, toISODate } from "@/lib/utils";
import type { LuggageType, TripStyle } from "@/lib/types";

interface Idea {
  city: string;
  country: string;
  emoji: string;
  season: string;
  blurb: string;
  style: TripStyle;
  luggage: LuggageType;
  nights: number;
}

/**
 * Static curation rather than a live API. Hand-picked trips with a real reason
 * to go beat an algorithmic list, and this doubles as a prefill for the wizard.
 */
const IDEAS: Idea[] = [
  {
    city: "Tokyo",
    country: "Japan",
    emoji: "🗼",
    season: "Late March",
    blurb: "Cherry blossom season. Layers, a good adapter, and very comfortable shoes.",
    style: "city-break",
    luggage: "carry-on",
    nights: 6,
  },
  {
    city: "Reykjavik",
    country: "Iceland",
    emoji: "🌋",
    season: "February",
    blurb: "Northern lights and sideways rain. Waterproof everything, thermals underneath.",
    style: "hiking",
    luggage: "checked",
    nights: 4,
  },
  {
    city: "Bali",
    country: "Indonesia",
    emoji: "🌴",
    season: "May",
    blurb: "Tropical heat either side of the wet season. Repellent matters more than you think.",
    style: "beach",
    luggage: "checked",
    nights: 9,
  },
  {
    city: "Interlaken",
    country: "Switzerland",
    emoji: "🏔️",
    season: "September",
    blurb: "Alpine trails with cool mornings. Blister plasters earn their place.",
    style: "hiking",
    luggage: "carry-on",
    nights: 5,
  },
  {
    city: "New York",
    country: "United States",
    emoji: "🗽",
    season: "October",
    blurb: "Crisp autumn, lots of walking, tiny hotel rooms. Pack for a carry-on.",
    style: "city-break",
    luggage: "carry-on",
    nights: 4,
  },
  {
    city: "Marrakesh",
    country: "Morocco",
    emoji: "🕌",
    season: "November",
    blurb: "Warm days, cold nights. Modest layers that come off by noon.",
    style: "vacation",
    luggage: "carry-on",
    nights: 5,
  },
];

export default function DiscoverPage() {
  const router = useRouter();
  const updateDraft = useStore((s) => s.updateDraft);

  /** Prefill the wizard so the user only has to confirm dates. */
  const planThis = (idea: Idea) => {
    const start = addDays(new Date(), 21);
    updateDraft({
      destination: `${idea.city}, ${idea.country}`,
      style: idea.style,
      luggage: idea.luggage,
      startDate: toISODate(start),
      endDate: toISODate(addDays(start, idea.nights)),
    });
    router.push("/trip/setup");
  };

  return (
    <div className="pt-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Discover
        </h1>
        <p className="mt-0.5 text-xs text-white/45">
          Pick a trip and we&apos;ll prefill the details
        </p>
      </header>

      <ul className="mt-5 flex flex-col gap-3">
        {IDEAS.map((idea) => (
          <li
            key={`${idea.city}-${idea.country}`}
            className="glass overflow-hidden rounded-4xl p-4"
          >
            <div className="flex items-start gap-3.5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/8 text-2xl">
                {idea.emoji}
              </span>

              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-white">
                  {idea.city}
                  <span className="ml-2 text-xs font-normal text-white/40">
                    {idea.country}
                  </span>
                </h2>
                <p className="mt-0.5 text-[11px] font-medium text-accent-400">
                  Best around {idea.season}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-white/55">
                  {idea.blurb}
                </p>
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              fullWidth
              className="mt-3.5"
              onClick={() => planThis(idea)}
            >
              Plan this trip
              <ArrowRight size={14} />
            </Button>
          </li>
        ))}
      </ul>

      <p className="mt-6 px-1 text-center text-[11px] leading-relaxed text-white/30">
        Suggestions are curated locally. Affiliate gear recommendations are on
        the roadmap.
      </p>
    </div>
  );
}
