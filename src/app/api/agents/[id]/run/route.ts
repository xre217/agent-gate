import { NextResponse } from "next/server";
import { simulateRun } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as {
      input?: string;
    };
    const result = await simulateRun(id, body.input);
    return NextResponse.json(result, {
      status: result.allowed ? 200 : 409,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed";
    const status = message.includes("not found") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
