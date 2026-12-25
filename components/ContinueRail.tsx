"use client";

import Link from "next/link";
import { useHistory, useBookmarks } from "@/lib/storage";
import { CoverImage } from "./CoverImage";

export function ContinueRail() {
  const { items, ready } = useHistory();
  const { items: bookmarks } = useBookmarks();

  if (!ready || (items.length === 0 && bookmarks.length === 0)) return null;

  const recent = items.slice(0, 10);

  return (
    <section className="surface p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 7v5l3 2" strokeLinecap="round" />
            <circle cx="12" cy="12" r="9" />
          </svg>
        </span>
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-fg">Pick up where you left off</h2>
          <p className="text-xs text-fg-faint">Stored in this browser only</p>
        </div>
        <Link
          href="/library"
          className="ml-auto rounded-full border border-line bg-surface2 px-3.5 py-1.5 text-xs font-bold text-brand-300 hover:text-fg"
        >
          Library →
        </Link>
      </div>

      {recent.length === 0 ? (
        <p className="rounded-xl border border-line bg-surface2 p-4 text-sm text-fg-muted">
          You have {bookmarks.length} bookmarked series but haven&apos;t opened a chapter yet.
        </p>
      ) : (
        <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {recent.map((h) => (
            <Link
              key={h.chapterSlug}
              href={`/manga/${h.mangaSlug}/read/${h.chapterSlug}`}
              className="group flex w-[260px] shrink-0 items-center gap-3 rounded-xl border border-line bg-surface2 p-2.5 transition hover:border-brand-500/50"
            >
              <CoverImage
                src={h.cover}
                alt={h.title}
                className="h-16 w-11 shrink-0 rounded-md object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-fg">{h.title}</span>
                <span className="mt-0.5 block truncate text-xs text-fg-faint">
                  {h.chapterLabel || "Chapter"}
                </span>
                <span className="mt-2 block h-1 w-full overflow-hidden rounded-full bg-line">
                  <span
                    className="block h-full rounded-full bg-brand-500"
                    style={{ width: `${Math.round((h.progress || 0) * 100)}%` }}
                  />
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
