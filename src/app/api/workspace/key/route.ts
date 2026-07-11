import { NextResponse } from "next/server";
import { getState, rotateApiKey } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await getState();
  return NextResponse.json({ apiKey: state.apiKey });
}

export async function POST() {
  const state = await rotateApiKey();
  return NextResponse.json({ apiKey: state.apiKey });
}
