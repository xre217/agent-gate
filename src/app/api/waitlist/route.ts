import { NextResponse } from "next/server";
import { joinWaitlist, listWaitlist, waitlistCount } from "@/lib/waitlist";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.get("count") === "1") {
    const count = await waitlistCount();
    return NextResponse.json({ count });
  }
  // Dev convenience — not for production without auth
  if (url.searchParams.get("list") === "1") {
    const entries = await listWaitlist();
    return NextResponse.json({ entries });
  }
  return NextResponse.json({ error: "Use ?count=1" }, { status: 400 });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      company?: string;
      role?: string;
      note?: string;
      source?: string;
    };
    if (!body.email?.trim()) {
      return NextResponse.json({ error: "email is required" }, { status: 400 });
    }
    const result = await joinWaitlist({
      email: body.email,
      company: body.company,
      role: body.role,
      note: body.note,
      source: body.source,
    });
    return NextResponse.json(result, {
      status: result.alreadyJoined ? 200 : 201,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}
