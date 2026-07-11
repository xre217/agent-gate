import { NextResponse } from "next/server";
import { setAgentKill } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as {
      killed?: boolean;
    };
    const killed = body.killed !== false;
    const state = await setAgentKill(id, killed);
    return NextResponse.json({ state });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed";
    const status = message.includes("not found") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
