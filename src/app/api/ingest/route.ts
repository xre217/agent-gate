import { NextResponse } from "next/server";
import { ingestRun } from "@/lib/store";

export const dynamic = "force-dynamic";

function extractApiKey(request: Request, body: { apiKey?: string }): string {
  const auth = request.headers.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  const headerKey = request.headers.get("x-api-key");
  if (headerKey) return headerKey.trim();
  return body.apiKey?.trim() || "";
}

/**
 * POST /api/ingest
 * Headers: Authorization: Bearer <apiKey>  OR  x-api-key: <apiKey>
 * Body: { agentId?, agentKey?, input?, output?, metadata?, source? }
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      apiKey?: string;
      agentId?: string;
      agentKey?: string;
      input?: string;
      output?: string;
      metadata?: Record<string, unknown>;
      source?: string;
    };

    const apiKey = extractApiKey(request, body);
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key required (Bearer, x-api-key, or body.apiKey)" },
        { status: 401 },
      );
    }

    const result = await ingestRun({
      apiKey,
      agentId: body.agentId,
      agentKey: body.agentKey,
      input: body.input,
      output: body.output,
      metadata: body.metadata,
      source: body.source,
    });

    return NextResponse.json(
      {
        allowed: result.allowed,
        reason: result.reason,
        run: result.run,
      },
      { status: result.allowed ? 200 : 409 },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed";
    const status = message.includes("Invalid API key") ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
