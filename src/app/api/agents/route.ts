import { NextResponse } from "next/server";
import { createAgent, getState } from "@/lib/store";
import type { RiskTier } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = await getState();
  return NextResponse.json({ agents: state.agents });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      owner?: string;
      riskTier?: RiskTier;
      evalPackId?: string;
    };
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    }
    const { state, agent } = await createAgent({
      name: body.name.trim(),
      description: body.description,
      owner: body.owner,
      riskTier: body.riskTier,
      evalPackId: body.evalPackId,
    });
    return NextResponse.json({ agent, state }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 500 },
    );
  }
}
