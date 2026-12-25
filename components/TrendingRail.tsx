"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import type { TrendingManga } from "@/lib/types";
import { CoverImage } from "./CoverImage";
import { Star } from "./Star";
import { RowSkeleton } from "./Skeleton";
import { prettyChapter } from "@/lib/format";

const PERIODS = [
  { id: "1d", label: "Today" },
  { id: "1w", label: "This week" },
  { id: "1m", label: "This month" },
] as const;

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

export function TrendingRail({ initial }: { initial: TrendingManga[] }) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["id"]>("1d");
  const trackRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useSWR<{ items: TrendingManga[] }>(
    period === "1d" ? null : `/api/trending?period=${period}`,
    fetcher
  );

  const items = period === "1d" ? initial : data?.items ?? [];

  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  }, [period]);

  const scroll = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.85, 900), behavior: "smooth" });
  };

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-[0_6px_20px_rgb(255_138_61/0.35)]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
            <path d="M12 2c1 4 5 5 5 9a5 5 0 1 1-10 0c0-2 1-3 2-4 0 1 .5 2 1.5 2C11 7 10.5 4.5 12 2Z" />
          </svg>
        </span>
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-fg sm:text-xl">Trending now</h2>
          <p className="text-xs text-fg-faint">What everyone is reading right now</p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <div className="flex rounded-full border border-line bg-surface2 p-1">
            {PERIODS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  period === p.id ? "bg-brand-600 text-white" : "text-fg-muted hover:text-fg"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <button onClick={() => scroll(-1)} aria-label="Scroll left" className="btn-ghost p-2">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="m15 6-6 6 6 6" strokeLinecap="round" />
            </svg>
          </button>
          <button onClick={() => scroll(1)} aria-label="Scroll right" className="btn-ghost p-2">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="m9 6 6 6-6 6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {isLoading ? (
        <RowSkeleton />
      ) : (
        <div
          ref={trackRef}
          className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
        >
          {items.map((item, i) => (
            <Link
              key={`${period}-${item.slug}`}
              href={`/manga/${item.slug}`}
              className="group relative w-[136px] shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-1 hover:border-brand-500/50 hover:shadow-card sm:w-[154px]"
            >
              <div className="relative aspect-[288/412] overflow-hidden">
                <CoverImage
                  src={item.cover}
                  alt={item.title}
                  eager={i < 4}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.06]"
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
                <span className="absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-md bg-ink-950/80 text-[11px] font-black text-brand-300">
                  {i + 1}
                </span>
              </div>
              <div className="space-y-1 p-2.5">
                <p className="line-clamp-2 text-[12px] font-bold leading-snug text-fg">
                  {item.title}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <Star value={item.rating} />
                  <span className="truncate text-[10px] font-semibold text-fg-faint">
                    {item.latestChapter ? prettyChapter(item.latestChapter, item.latestChapter) : "—"}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
