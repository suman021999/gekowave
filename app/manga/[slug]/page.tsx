import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { mangaDetail } from "@/lib/service";
import { MangaDetailClient } from "./MangaDetailClient";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const detail = await mangaDetail(slug);
    if (!detail.title) return { title: "Series not found" };
    return {
      title: detail.title,
      description:
        detail.description.slice(0, 180) ||
        `Read ${detail.title} online — ${detail.chapters.length} chapters available.`,
    };
  } catch {
    return { title: "Series" };
  }
}

export default async function MangaPage({ params }: Props) {
  const { slug } = await params;
  let detail;
  try {
    detail = await mangaDetail(slug);
  } catch {
    notFound();
  }
  if (!detail.title) notFound();

  return <MangaDetailClient detail={detail} />;
}
