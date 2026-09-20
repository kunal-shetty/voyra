/**
 * The single entry point the rest of the app talks to.
 *
 * Nothing outside this folder knows which model produced a list. Swapping
 * providers means adding a file here and a branch below — no UI changes.
 *
 * Fallback policy: if no key is configured we use the deterministic generator.
 * If a key IS configured but the live call fails, we still fall back to the
 * deterministic list rather than showing the user an error, because a slightly
 * generic packing list beats a failed screen. The response reports which path
 * was taken so the UI can stay honest about it.
 */

import type { GeneratedList, TripDraft, WeatherSummary } from "../types";
import { generateWithGroq, groqModel, hasGroqKey } from "./groq";
import { generateMockList } from "./mock";
import { normalizeGeneratedList } from "./validate";

export type GenerationSource = "groq" | "fallback";

export interface GenerationResult {
  list: GeneratedList;
  source: GenerationSource;
  /** Populated when we fell back because a live call failed. */
  warning?: string;
  model?: string;
}

export interface GenerateOptions {
  draft: TripDraft;
  weather?: WeatherSummary | null;
  signal?: AbortSignal;
  /** Force the deterministic generator (used by tests and previews). */
  forceMock?: boolean;
}

export function providerName(): string {
  if (hasGroqKey()) return `groq:${groqModel()}`;
  return "mock";
}

export async function generatePackingList({
  draft,
  weather,
  signal,
  forceMock,
}: GenerateOptions): Promise<GenerationResult> {
  const mock = () =>
    normalizeGeneratedList(generateMockList(draft, weather))!;

  if (forceMock || !hasGroqKey()) {
    return { list: mock(), source: "fallback" };
  }

  try {
    const list = await generateWithGroq({ draft, weather, signal });
    return { list, source: "groq", model: groqModel() };
  } catch (error) {
    const warning =
      error instanceof Error ? error.message : "Unknown AI provider error";
    return { list: mock(), source: "fallback", warning };
  }
}

export { generateMockList } from "./mock";
export { normalizeGeneratedList, extractJson } from "./validate";
export { SYSTEM_PROMPT, buildUserPrompt } from "./prompt";
