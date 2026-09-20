/**
 * GET /api/health
 *
 * Reports which generation path is live so the profile screen can tell the
 * truth about whether lists come from a model or the built-in generator.
 * Intentionally exposes no secret material — only the provider name.
 */

import { NextResponse } from "next/server";
import { providerName } from "@/lib/ai";

export const dynamic = "force-dynamic";

export async function GET() {
  const provider = providerName();

  return NextResponse.json({
    ok: true,
    provider,
    live: provider !== "mock",
    time: new Date().toISOString(),
  });
}
