import { NextResponse } from "next/server";
import { buildAuditReport } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const report = await buildAuditReport();
  return NextResponse.json(report);
}
