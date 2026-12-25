"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { MangaDetail } from "@/lib/types";
import { CoverImage } from "@/components/CoverImage";
import { useBookmarks } from "@/lib/storage";
import { prettyChapter } from "@/lib/format";

const niceChapter = prettyChapter;

export function MangaDetailClient({ detail }: { detail: MangaDetail }) {
  const { has, toggle, ready } = useBookmarks();
  const [query, setQuery] = useState("");
  const [asc, setAsc] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const bookmarked = has(detail.slug);

  const chapters = useMemo(() => {
    const list = [...detail.chapters];
    const filtered = query.trim()
      ? list.filter((c) =>
          `${c.title} ${c.slug}`.toLowerCase().includes(query.trim().toLowerCase())
        )
      : list;
    return asc ? filtered.reverse() : filtered;
  }, [detail.chapters, query, asc]);

  const visible = expanded ? chapters : chapters.slice(0, 30);
  const newest = detail.chapters[0];
  const first = detail.chapters[detail.chapters.length - 1];

  return (
    <div className="pb-16">
      {/* banner */}
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-25 dark:opacity-30">
          <CoverImage src={detail.cover} alt="" eager className="h-full w-full scale-125 object-cover blur-2xl" />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/70 via-bg/85 to-bg" />

        <div className="container-x relative flex flex-col gap-6 py-8 sm:flex-row sm:py-10">
          <div className="mx-auto w-44 shrink-0 overflow-hidden rounded-2xl border border-line shadow-card sm:mx-0 sm:w-56">
            <CoverImage
              src={detail.cover}
              alt={detail.title}
              eager
              className="aspect-[288/412] w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-black leading-tight tracking-tight text-fg sm:text-4xl">
              {detail.title}
            </h1>

            {detail.altTitles.length > 0 ? (
              <p className="mt-2 line-clamp-2 text-sm text-fg-faint">{detail.altTitles.join(" · ")}</p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {detail.status ? (
                <span
                  className={
                    /ongoing/i.test(detail.status)
                      ? "tag-on"
                      : /completed/i.test(detail.status)
                        ? "tag-done"
                        : "tag-pause"
                  }
                >
                  {detail.status}
                </span>
              ) : null}
              {detail.rating ? (
                <span className="tag-star">
                  ★ {detail.rating.toFixed(2)}
                  {detail.ratingVotes ? (
                    <span className="font-medium opacity-70">({detail.ratingVotes})</span>
                  ) : null}
                </span>
              ) : null}
              {detail.author ? <span className="tag">{detail.author}</span> : null}
            </div>

            <dl className="mt-5 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Chapters", value: detail.chapters.length || "—" },
                { label: "Views", value: detail.views || "—" },
                { label: "Bookmarks", value: detail.bookmarks || "—" },
                { label: "Last update", value: detail.lastUpdate || "—" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-line bg-surface px-3 py-2.5">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-fg-faint">
                    {s.label}
                  </dt>
                  <dd className="mt-0.5 truncate text-sm font-bold text-fg">{s.value}</dd>
                </div>
              ))}
            </dl>

            {detail.latestChapter ? (
              <p className="mt-3 text-xs text-fg-faint">
                Newest chapter:{" "}
                <span className="font-semibold text-fg-muted">
                  {niceChapter(detail.chapters[0]?.title ?? "", detail.latestChapter)}
                </span>
              </p>
            ) : null}

            {detail.genres.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {detail.genres.map((g) => (
                  <Link key={g} href={`/browse?genres=${encodeURIComponent(g)}`} className="chip">
                    {g}
                  </Link>
                ))}
              </div>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-3">
              {first ? (
                <Link href={`/manga/${detail.slug}/read/${first.slug}`} className="btn-primary">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Start reading
                </Link>
              ) : null}
              {newest ? (
                <Link href={`/manga/${detail.slug}/read/${newest.slug}`} className="btn-ghost">
                  Latest chapter
                </Link>
              ) : null}
              <button
                onClick={() =>
                  toggle({
                    slug: detail.slug,
                    title: detail.title,
                    cover: detail.cover,
                    chapterSlug: newest?.slug,
                    chapterLabel: newest ? niceChapter(newest.title, newest.slug) : undefined,
                  })
                }
                className={`btn ${
  bookmarked
    ? "bg-brand-100 text-brand-800 ring-1 ring-brand-300 dark:bg-brand-500/20 dark:text-brand-200 dark:ring-brand-500/50"
    : "btn-ghost"
}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill={bookmarked && ready ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M6 4h12v17l-6-4-6 4V4Z" strokeLinejoin="round" />
                </svg>
                {bookmarked ? "In library" : "Add to library"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* body */}
      <div className="container-x mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <section>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-extrabold text-fg">
              Chapters{" "}
              <span className="text-sm font-semibold text-fg-faint">
                ({detail.chapters.length})
              </span>
            </h2>
            <div className="ml-auto flex items-center gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to chapter…"
                className="field w-44"
              />
              <button onClick={() => setAsc((v) => !v)} className="btn-ghost px-3">
                {asc ? "Oldest ↑" : "Newest ↓"}
              </button>
            </div>
          </div>

          {chapters.length === 0 ? (
            <div className="surface p-8 text-center text-sm text-fg-muted">
              No chapters matched “{query}”.
            </div>
          ) : (
            <>
              <ul className="surface divide-y divide-line overflow-hidden">
                {visible.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/manga/${detail.slug}/read/${c.slug}`}
                      className="flex items-center gap-3 px-4 py-3 transition hover:bg-brand-500/10"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface2 text-[11px] font-black text-brand-300">
                        #
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-fg">
                          {niceChapter(c.title, c.slug)}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-fg-faint">{c.releasedAgo}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              {chapters.length > 30 ? (
                <button onClick={() => setExpanded((v) => !v)} className="btn-ghost mt-4 w-full">
                  {expanded ? "Show fewer chapters" : `Show all ${chapters.length} chapters`}
                </button>
              ) : null}
            </>
          )}
        </section>

        <aside className="space-y-4">
          <div className="surface p-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-fg-faint">Synopsis</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-fg-muted">
              {detail.description || "No synopsis available for this series yet."}
            </p>
          </div>

          <div className="surface p-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-fg-faint">Details</h2>
            <dl className="space-y-2 text-sm">
              {[
                ["Author", detail.author || "Unknown"],
                ["Status", detail.status || "Unknown"],
                ["Type", detail.genres[0] ?? "Series"],
                ["Chapters", String(detail.chapters.length)],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between gap-4 border-b border-line pb-2 last:border-0"
                >
                  <dt className="text-fg-faint">{k}</dt>
                  <dd className="truncate font-semibold text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
