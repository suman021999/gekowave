import { NextResponse } from "next/server";
import { homePayload } from "@/lib/service";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = await homePayload();
  return NextResponse.json(payload, {
    headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300" },
  });
}
