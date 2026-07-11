import { NextResponse } from "next/server";
import { getState, setGlobalKill } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await getState();
  return NextResponse.json({ globalKill: state.globalKill });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { on?: boolean };
    if (typeof body.on !== "boolean") {
      return NextResponse.json({ error: "on: boolean required" }, { status: 400 });
    }
    const state = await setGlobalKill(body.on);
    return NextResponse.json({ state, globalKill: state.globalKill });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 500 },
    );
  }
}
