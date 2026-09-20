/**
 * POST /api/generate
 *
 * Body: TripDraft
 * Returns: { trip, source, warning?, weather? }
 *
 * Weather is fetched in parallel but treated as strictly optional — a failure
 * there must never block list generation.
 */

import { NextResponse } from "next/server";
import { generatePackingList } from "@/lib/ai";
import { parseDraft } from "@/lib/draft";
import { toTrip } from "@/lib/trips";
import { getWeatherSummary } from "@/lib/weather";

// Generation depends on live upstream calls; never statically cache it.
export const dynamic = "force-dynamic";

/** Weather should never hold up the response for long. */
const WEATHER_TIMEOUT_MS = 6000;

export async function POST(request: Request) {
  let raw: unknown;

  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseDraft(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { draft } = parsed;

  // Best-effort weather with a hard timeout.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WEATHER_TIMEOUT_MS);

  let weather = null;
  try {
    weather = await getWeatherSummary(
      draft.destination,
      draft.startDate,
      draft.endDate,
      controller.signal,
    );
  } catch {
    weather = null;
  } finally {
    clearTimeout(timer);
  }

  const { list, source, warning, model } = await generatePackingList({
    draft,
    weather,
  });

  const trip = toTrip(list, draft, weather);

  return NextResponse.json({
    trip,
    source,
    ...(warning ? { warning } : {}),
    ...(model ? { model } : {}),
    weatherAvailable: Boolean(weather),
  });
}
