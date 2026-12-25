import { NextResponse } from "next/server";
import { jsonError } from "@/lib/geko";
import { chapterPayload } from "@/lib/service";

export const dynamic = "force-dynamic";

interface Ctx {
  params: Promise<{ slug: string; chapter: string }>;
}

export async function GET(_req: Request, { params }: Ctx) {
  const { slug, chapter } = await params;
  const mangaSlug = slug.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 160);
  const chapterSlug = chapter.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 200);
  if (!mangaSlug || !chapterSlug) return jsonError("Missing slug", 400);

  const payload = await chapterPayload(mangaSlug, chapterSlug);
  if (!payload) {
    return jsonError("Chapter not found on the upstream site", 404);
  }

  return NextResponse.json(payload, {
    headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" },
  });
}
