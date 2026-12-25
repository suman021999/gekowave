import { NextResponse, type NextRequest } from "next/server";
import { jsonError } from "@/lib/geko";
import { browseCatalogue } from "@/lib/service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;

  try {
    const result = await browseCatalogue({
      q: sp.get("q") ?? undefined,
      status: sp.get("status") ?? undefined,
      type: sp.get("type") ?? undefined,
      sort: sp.get("sort") ?? undefined,
      genres: (sp.get("genres") ?? "").split(",").filter(Boolean),
      page: Number(sp.get("page") ?? 1),
    });
    return NextResponse.json(result);
  } catch (error) {
    return jsonError(
      error instanceof Error ? error.message : "Failed to reach the upstream catalogue"
    );
  }
}
