/**
 * GET /api/weather?destination=Tokyo&start=2026-04-01&end=2026-04-07
 *
 * Returns a WeatherSummary, or null when the destination can't be resolved.
 * Deliberately returns 200 with `weather: null` for unresolved places so the
 * client can treat "no weather" as a normal state rather than an error.
 */

import { NextResponse } from "next/server";
import { getWeatherSummary } from "@/lib/weather";

export const dynamic = "force-dynamic";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIMEOUT_MS = 6000;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const destination = (searchParams.get("destination") ?? "").trim();
  const start = searchParams.get("start") ?? "";
  const end = searchParams.get("end") ?? "";

  if (!destination) {
    return NextResponse.json(
      { error: "destination is required" },
      { status: 400 },
    );
  }
  if (!ISO_DATE.test(start) || !ISO_DATE.test(end)) {
    return NextResponse.json(
      { error: "start and end must be yyyy-mm-dd" },
      { status: 400 },
    );
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const weather = await getWeatherSummary(destination, start, end, controller.signal);
    return NextResponse.json({ weather });
  } catch {
    return NextResponse.json({ weather: null });
  } finally {
    clearTimeout(timer);
  }
}
