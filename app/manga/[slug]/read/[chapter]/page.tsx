import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chapterPayload } from "@/lib/service";
import { ReaderClient } from "./ReaderClient";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string; chapter: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, chapter } = await params;
  try {
    const data = await chapterPayload(slug, chapter);
    if (!data) return { title: "Chapter not found" };
    return { title: `${data.title} — ${data.chapterLabel}` };
  } catch {
    return { title: "Reader" };
  }
}

export default async function ReaderPage({ params }: Props) {
  const { slug, chapter } = await params;
  const data = await chapterPayload(slug, chapter);
  if (!data) notFound();

  return <ReaderClient payload={data} />;
}
