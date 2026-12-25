import { NextResponse, type NextRequest } from "next/server";
import { trending } from "@/lib/service";

export const dynamic = "force-dynamic";

const PERIODS = ["1d", "1w", "1m"];

export async function GET(req: NextRequest) {
  const requested = req.nextUrl.searchParams.get("period") ?? "1d";
  const period = PERIODS.includes(requested) ? requested : "1d";
  const items = await trending(period as "1d" | "1w" | "1m", 18);
  return NextResponse.json({ items });
}
