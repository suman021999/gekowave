import { NextResponse } from "next/server";
import { jsonError } from "@/lib/geko";
import { genreList } from "@/lib/service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const genres = await genreList();
    return NextResponse.json(
      { genres },
      { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400" } }
    );
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Failed to load genres");
  }
}
