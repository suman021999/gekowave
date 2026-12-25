import { NextResponse } from "next/server";
import { jsonError } from "@/lib/geko";
import { mangaDetail } from "@/lib/service";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ slug: string }>;
}

export async function GET(_req: Request, { params }: Ctx) {
  const { slug: rawSlug } = await params;
  const slug = rawSlug.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 160);
  if (!slug) return jsonError("Missing series slug", 400);

  try {
    const detail = await mangaDetail(slug);
    if (!detail.title) return jsonError("Series not found on the upstream site", 404);

    return NextResponse.json(detail, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load series";
    return jsonError(message, message.includes("404") ? 404 : 502);
  }
}
