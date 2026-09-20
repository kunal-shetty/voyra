/**
 * The prompt + JSON contract handed to whichever model we're using.
 *
 * Kept in one place so the Groq provider (and any future provider) sends
 * byte-identical instructions. Vague prompts are the number one cause of
 * "the model returned markdown" bugs, so this leans explicit.
 */

import { CATEGORY_LIST } from "../categories";
import type { TripDraft, WeatherSummary } from "../types";
import { tripLength, totalTravelers } from "../utils";

export const SYSTEM_PROMPT = `You are PackPilot, an expert travel packing assistant.
You produce practical, specific, correctly-quantified packing lists.

Rules you must never break:
1. Reply with a SINGLE valid JSON object. No markdown, no code fences, no commentary before or after.
2. Every item must be a real, packable physical object. Never output abstract advice as an item.
3. Quantities must be integers >= 1, scaled to the trip length and traveler count.
4. Use ONLY these category ids: ${CATEGORY_LIST.map((c) => c.id).join(", ")}.
5. Anything in "forgottenItems" must be a string, not an object.
6. Keep item names short (1-4 words), title-cased, with no trailing quantity (the quantity is a separate field).
7. Never invent weather numbers — use only the weather context provided.`;

export interface GenerateContext {
  draft: TripDraft;
  weather?: WeatherSummary | null;
}

/** Render the weather block, or an explicit "unknown" so the model can't guess. */
function weatherBlock(weather?: WeatherSummary | null): string {
  if (!weather) {
    return "Weather context: UNAVAILABLE. Do not state specific temperatures; pack for the trip style and season instead.";
  }

  const lines = [
    `Weather context for ${weather.place}:`,
    `- Source: ${weather.source === "forecast" ? "real forecast" : "historical seasonal estimate (NOT a forecast)"}`,
    `- Climate band: ${weather.climate}`,
    `- Typical high: ${weather.avgHigh}°C, typical low: ${weather.avgLow}°C`,
    `- Rain likely: ${weather.rainy ? "yes" : "no"}`,
  ];

  if (weather.source === "forecast" && weather.days.length) {
    const preview = weather.days
      .slice(0, 5)
      .map((d) => `${d.date}: ${d.tempMin}-${d.tempMax}°C, ${d.label}`)
      .join("; ");
    lines.push(`- Daily: ${preview}`);
  }

  return lines.join("\n");
}

export function buildUserPrompt({ draft, weather }: GenerateContext): string {
  const days = tripLength(draft.startDate, draft.endDate);
  const travelers = totalTravelers(draft.travelers);

  return `Plan a packing list for this trip.

TRIP
- Destination: ${draft.destination}
- Dates: ${draft.startDate} to ${draft.endDate} (${days} day${days === 1 ? "" : "s"})
- Travelers: ${draft.travelers.adults} adult(s), ${draft.travelers.kids} kid(s), ${draft.travelers.babies} baby/babies (total ${travelers})
- Luggage: ${draft.luggage}
- Trip style: ${draft.style}

${weatherBlock(weather)}

REQUIREMENTS
- Return 25-45 items total across the categories that make sense for this trip.
- Scale clothing quantities to ${days} days; assume laundry is NOT available unless the trip exceeds 10 days.
- ${
    draft.luggage === "carry-on"
      ? "Carry-on only: keep liquids travel-sized (<=100ml) and cap clothing volumes. Flag anything that risks a liquid or size limit."
      : draft.luggage === "personal-item"
        ? "Personal item only: be ruthless. Only true essentials, minimal duplicates."
        : "Checked bag: full-size toiletries and bulkier gear are fine."
  }
- Mark 3-6 items as essential:true where forgetting them would ruin the trip.
- Include a reason string on every essential item explaining why, referencing the weather or trip style.
- forgottenItems: 3-5 items people most commonly forget for THIS specific trip type.
- tips: up to 3 short, concrete packing tips.

Return exactly this JSON shape:
{
  "title": string,
  "summary": string,
  "categories": [
    { "category": "${CATEGORY_LIST[0].id}", "items": [ { "name": string, "quantity": number, "essential": boolean, "reason": string } ] }
  ],
  "forgottenItems": [string],
  "tips": [string]
}`;
}
