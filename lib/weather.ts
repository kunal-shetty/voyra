/**
 * Weather via Open-Meteo — free, no API key, no signup.
 *
 * The genuinely tricky part: trips are usually planned weeks or months out, but
 * forecasts only exist ~16 days ahead. Rather than render a fake 7-day forecast
 * for a trip in November, we have two honest modes:
 *
 *   forecast  -> real data, used when the trip start is inside the window
 *   seasonal  -> a latitude/day-of-year climate estimate, clearly labelled
 *
 * The generator consumes this either way, so packing advice stays sensible for
 * trips planned a year out.
 */

import type {
  Climate,
  WeatherDay,
  WeatherSummary,
} from "./types";

const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

/** Open-Meteo exposes forecast reliably to 16 days; we stay a little inside. */
const FORECAST_HORIZON_DAYS = 14;

export interface GeoPlace {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

function round(n: number, dp = 0): number {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}

/** WMO weather interpretation codes -> readable label + emoji. */
export function describeWeatherCode(code: number): {
  label: string;
  emoji: string;
} {
  if (code === 0) return { label: "Clear sky", emoji: "☀️" };
  if (code === 1) return { label: "Mainly clear", emoji: "🌤️" };
  if (code === 2) return { label: "Partly cloudy", emoji: "⛅" };
  if (code === 3) return { label: "Overcast", emoji: "☁️" };
  if (code === 45 || code === 48) return { label: "Fog", emoji: "🌫️" };
  if (code >= 51 && code <= 55) return { label: "Drizzle", emoji: "🌦️" };
  if (code === 56 || code === 57) return { label: "Freezing drizzle", emoji: "🌧️" };
  if (code === 61) return { label: "Light rain", emoji: "🌦️" };
  if (code === 63 || code === 65) return { label: "Rain", emoji: "🌧️" };
  if (code === 66 || code === 67) return { label: "Freezing rain", emoji: "🌧️" };
  if (code >= 71 && code <= 77) return { label: "Snow", emoji: "❄️" };
  if (code >= 80 && code <= 82) return { label: "Rain showers", emoji: "🌦️" };
  if (code === 85 || code === 86) return { label: "Snow showers", emoji: "🌨️" };
  if (code >= 95) return { label: "Thunderstorm", emoji: "⛈️" };
  return { label: "Unsettled", emoji: "🌥️" };
}

/** Look up a destination by free-text name. Returns null when not found. */
export async function geocode(
  place: string,
  signal?: AbortSignal,
): Promise<GeoPlace | null> {
  const query = place.trim();
  if (!query) return null;

  const url = `${GEOCODE_URL}?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;

  try {
    const res = await fetch(url, { signal, cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: GeoPlace[] };
    return data.results?.[0] ?? null;
  } catch {
    return null;
  }
}

/** Classify a climate from its typical temperatures and latitude. */
function classifyClimate(
  avgHigh: number,
  latitude: number,
  rainy: boolean,
): Climate {
  if (Math.abs(latitude) < 23.5 && avgHigh >= 26) return "tropical";
  if (avgHigh <= 2) return "freezing";
  if (avgHigh <= 10) return "cold";
  if (avgHigh <= 18) return "mild";
  if (avgHigh <= 27) return rainy ? "mild" : "warm";
  return "hot";
}

/** yyyy-mm-dd in UTC, used for the representative seasonal day. */
function toISODateUTC(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Day-of-year, 1..366, in UTC (stable regardless of server timezone). */
function dayOfYear(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  return Math.floor((date.getTime() - start) / 86_400_000);
}

/**
 * Estimate a typical day's high/low from latitude and time of year.
 *
 * This is a deliberately simple model: annual mean falls with latitude, and
 * the seasonal swing grows with latitude, peaking in late July (northern) or
 * late January (southern). It is not a forecast and the UI says so.
 */
function seasonalEstimate(
  latitude: number,
  date: Date,
): { high: number; low: number } {
  const absLat = Math.abs(latitude);
  const mean = 27 - 0.35 * absLat;
  const amplitude = Math.min(18, 0.3 * absLat);

  // Peak warmth at day ~202 (21 Jul) north, ~20 (20 Jan) south.
  const peakDay = latitude >= 0 ? 202 : 20;
  const offset = ((dayOfYear(date) - peakDay) / 365) * 2 * Math.PI;
  const seasonal = amplitude * Math.cos(offset);

  const high = mean + seasonal + 4;
  const low = mean + seasonal - 4;
  return { high, low };
}

function buildAdvice(w: {
  climate: Climate;
  rainy: boolean;
  avgHigh: number;
  avgLow: number;
}): string[] {
  const advice: string[] = [];

  if (w.climate === "freezing" || w.climate === "cold") {
    advice.push("Pack layers you can peel off — mornings bite, afternoons ease.");
  }
  if (w.climate === "hot" || w.climate === "tropical") {
    advice.push("Light, breathable fabrics. You will sweat through cotton.");
  }
  if (w.rainy) {
    advice.push("Rain is likely — a packable shell beats a hotel umbrella.");
  }
  if (w.avgHigh - w.avgLow >= 12) {
    advice.push("Big day-to-night temperature swing, so plan for both ends.");
  }
  if (w.climate === "tropical") {
    advice.push("Insect repellent matters more than you think in the evenings.");
  }

  return advice.slice(0, 3);
}

/**
 * Get a weather summary for a trip. Returns null only when the destination
 * can't be resolved at all — the caller should treat weather as optional.
 */
export async function getWeatherSummary(
  destination: string,
  startDate: string,
  endDate: string,
  signal?: AbortSignal,
): Promise<WeatherSummary | null> {
  const place = await geocode(destination, signal);
  if (!place) return null;

  const start = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) return null;

  const daysUntilStart = Math.floor(
    (start.getTime() - Date.now()) / 86_400_000,
  );

  const label = [place.name, place.country].filter(Boolean).join(", ");

  const withinForecast =
    daysUntilStart <= FORECAST_HORIZON_DAYS && daysUntilStart >= -16;

  if (withinForecast) {
    const forecast = await tryForecast(place, startDate, endDate, signal);
    if (forecast) return forecast;
  }

  return seasonalSummary(place, label, startDate, endDate);
}

/** Attempt a real forecast; returns null on any failure so we can fall back. */
async function tryForecast(
  place: GeoPlace,
  startDate: string,
  endDate: string,
  signal?: AbortSignal,
): Promise<WeatherSummary | null> {
  const url =
    `${FORECAST_URL}?latitude=${place.latitude}&longitude=${place.longitude}` +
    "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code" +
    "&timezone=auto&forecast_days=16";

  try {
    const res = await fetch(url, { signal, cache: "no-store" });
    if (!res.ok) return null;

    const data = (await res.json()) as {
      daily?: {
        time: string[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        precipitation_probability_max: (number | null)[];
        weather_code: number[];
      };
    };

    const daily = data.daily;
    if (!daily?.time?.length) return null;

    const days: WeatherDay[] = [];
    for (let i = 0; i < daily.time.length; i += 1) {
      const date = daily.time[i];
      if (date < startDate || date > endDate) continue;
      const code = daily.weather_code[i] ?? 0;
      const { label, emoji } = describeWeatherCode(code);
      days.push({
        date,
        tempMax: round(daily.temperature_2m_max[i] ?? 0),
        tempMin: round(daily.temperature_2m_min[i] ?? 0),
        precipitationChance: round(daily.precipitation_probability_max[i] ?? 0),
        code,
        label,
        emoji,
      });
    }

    if (!days.length) return null;

    const avg = (nums: number[]) =>
      nums.reduce((a, b) => a + b, 0) / nums.length;
    const avgHigh = round(avg(days.map((d) => d.tempMax)));
    const avgLow = round(avg(days.map((d) => d.tempMin)));
    const maxPrecip = Math.max(...days.map((d) => d.precipitationChance));
    const rainy = maxPrecip >= 45;

    const climate = classifyClimate(avgHigh, place.latitude, rainy);

    return {
      place: [place.name, place.country].filter(Boolean).join(", "),
      latitude: place.latitude,
      longitude: place.longitude,
      source: "forecast",
      climate,
      avgHigh,
      avgLow,
      rainy,
      days,
      advice: buildAdvice({ climate, rainy, avgHigh, avgLow }),
    };
  } catch {
    return null;
  }
}

/** Latitude/time-of-year estimate for trips beyond the forecast window. */
function seasonalSummary(
  place: GeoPlace,
  label: string,
  startDate: string,
  endDate: string,
): WeatherSummary {
  const start = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) {
    // Defensive: caller validates dates, but never emit NaN temperatures.
    start.setTime(Date.now());
  }

  // Sample the middle of the trip rather than the first day: for a two-week
  // trip straddling a season boundary, the midpoint is far more representative.
  const end = new Date(`${endDate}T00:00:00Z`);
  const midpoint = new Date(start);
  if (!Number.isNaN(end.getTime()) && end > start) {
    midpoint.setTime(start.getTime() + (end.getTime() - start.getTime()) / 2);
  }

  const estimate = seasonalEstimate(place.latitude, midpoint);

  const rainyMonths = estimate.high < 12 ? "snow" : "rain";
  const rainy = Math.abs(place.latitude) > 5 && estimate.high < 26;
  const climate = classifyClimate(estimate.high, place.latitude, rainy);

  // Show a single representative day rather than inventing a 7-day series.
  const { label: wLabel, emoji } = { label: "Seasonal estimate", emoji: "🗓️" };

  return {
    place: label,
    latitude: place.latitude,
    longitude: place.longitude,
    source: "seasonal",
    climate,
    avgHigh: round(estimate.high),
    avgLow: round(estimate.low),
    rainy,
    days: [
      {
        date: toISODateUTC(midpoint),
        tempMax: round(estimate.high),
        tempMin: round(estimate.low),
        precipitationChance: rainy ? 45 : 15,
        code: rainy ? 61 : 1,
        label: wLabel,
        emoji,
      },
    ],
    advice: [
      `Historical ${rainyMonths} patterns, not a forecast — check again about two weeks out.`,
      ...buildAdvice({
        climate,
        rainy,
        avgHigh: estimate.high,
        avgLow: estimate.low,
      }),
    ].slice(0, 3),
  };
}
