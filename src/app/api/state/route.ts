import { NextResponse } from "next/server";
import { getState, resetState, runtimeInfo } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await getState();
  return NextResponse.json({ ...state, runtime: runtimeInfo() });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { action?: string };
  if (body.action === "reset") {
    const state = await resetState();
    return NextResponse.json(state);
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
