/**
 * Groq provider.
 *
 * Groq exposes an OpenAI-compatible chat completions endpoint, so this is a
 * plain `fetch` — no SDK dependency needed. We use JSON mode plus our own
 * validation, because JSON mode guarantees *parseable* output but not output
 * that matches our schema.
 */

import type { GeneratedList, TripDraft, WeatherSummary } from "../types";
import { SYSTEM_PROMPT, buildUserPrompt } from "./prompt";
import { extractJson, normalizeGeneratedList } from "./validate";

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

/** Override with GROQ_MODEL if you want to try a different/faster model. */
const DEFAULT_MODEL = "llama-3.3-70b-versatile";

export interface ProviderInput {
  draft: TripDraft;
  weather?: WeatherSummary | null;
  signal?: AbortSignal;
}

export function groqModel(): string {
  return process.env.GROQ_MODEL?.trim() || DEFAULT_MODEL;
}

export function hasGroqKey(): boolean {
  return Boolean(process.env.GROQ_API_KEY?.trim());
}

export async function generateWithGroq({
  draft,
  weather,
  signal,
}: ProviderInput): Promise<GeneratedList> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new Error("GROQ_API_KEY is not set");

  const res = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: groqModel(),
      temperature: 0.4,
      max_tokens: 3000,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt({ draft, weather }) },
      ],
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(
      `Groq request failed (${res.status}): ${detail.slice(0, 300)}`,
    );
  }

  const payload = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("Groq returned an empty completion");

  const list = normalizeGeneratedList(extractJson(content));
  if (!list) throw new Error("Groq returned JSON we could not interpret");

  return list;
}
