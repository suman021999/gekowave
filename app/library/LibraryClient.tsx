"use client";

import Link from "next/link";
import { useBookmarks, useHistory } from "@/lib/storage";
import { CoverImage } from "@/components/CoverImage";

export function LibraryClient() {
  const { items: bookmarks, ready, toggle, clear } = useBookmarks();
  const { items: history, clear: clearHistory } = useHistory();

  if (!ready) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-24 w-full" />
        ))}
      </div>
    );
  }

  if (bookmarks.length === 0 && history.length === 0) {
    return (
      <div className="surface p-12 text-center">
        <p className="text-4xl">📚</p>
        <p className="mt-3 text-lg font-bold text-fg">Your library is empty</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-fg-faint">
          Open any series and hit <span className="font-semibold text-fg-muted">Add to library</span>{" "}
          to keep track of it. Reading progress is saved automatically as you scroll.
        </p>
        <Link href="/browse" className="btn-primary mt-6">
          Browse the catalogue
        </Link>
      </div>
    );
  }

  const historyByManga = new Map(history.map((h) => [h.mangaSlug, h]));

  return (
    <div className="space-y-10">
      <section>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-extrabold text-fg">
            Bookmarks{" "}
            <span className="text-sm font-semibold text-fg-faint">({bookmarks.length})</span>
          </h2>
          {bookmarks.length > 0 ? (
            <button onClick={clear} className="btn-ghost ml-auto text-xs">
              Clear all
            </button>
          ) : null}
        </div>

        {bookmarks.length === 0 ? (
          <p className="surface p-6 text-sm text-fg-muted">No bookmarks yet.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {bookmarks.map((b) => {
              const progress = historyByManga.get(b.slug);
              return (
                <div
                  key={b.slug}
                  className="group relative overflow-hidden rounded-2xl border border-line bg-surface"
                >
                  {/* Card link: cover + title only — the Continue/Read link below
                      must NOT be nested inside this <a>. */}
                  <Link href={`/manga/${b.slug}`} className="block">
                    <div className="relative aspect-[288/412] overflow-hidden">
                      <CoverImage
                        src={b.cover || progress?.cover || ""}
                        alt={b.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
                    </div>
                    <div className="p-3">
                      <p className="line-clamp-2 text-[13px] font-bold leading-snug text-fg">
                        {b.title}
                      </p>
                    </div>
                  </Link>

                  {/* Secondary link — sibling of the card link, not a child */}
                  {progress ? (
                    <Link
                      href={`/manga/${b.slug}/read/${progress.chapterSlug}`}
                      className="block truncate px-3 pb-3 text-[11px] font-semibold text-brand-300 hover:text-brand-200"
                    >
                      Continue · {progress.chapterLabel}
                    </Link>
                  ) : b.chapterSlug ? (
                    <Link
                      href={`/manga/${b.slug}/read/${b.chapterSlug}`}
                      className="block truncate px-3 pb-3 text-[11px] font-semibold text-fg-muted hover:text-fg"
                    >
                      Read · {b.chapterLabel}
                    </Link>
                  ) : null}

                  <button
                    onClick={() => toggle({ slug: b.slug, title: b.title, cover: b.cover })}
                    aria-label={`Remove ${b.title} from library`}
                    className="absolute right-2 top-2 z-10 grid h-7 w-7 place-items-center rounded-lg bg-ink-950/80 text-slate-200 opacity-0 transition hover:bg-rose-500 hover:text-white group-hover:opacity-100"
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-lg font-extrabold text-fg">
            Reading history{" "}
            <span className="text-sm font-semibold text-fg-faint">({history.length})</span>
          </h2>
          {history.length > 0 ? (
            <button onClick={clearHistory} className="btn-ghost ml-auto text-xs">
              Clear history
            </button>
          ) : null}
        </div>

        {history.length === 0 ? (
          <p className="surface p-6 text-sm text-fg-muted">
            Nothing read yet — open a chapter and it will show up here.
          </p>
        ) : (
          <ul className="space-y-2">
            {history.map((h) => (
              <li
                key={h.chapterSlug}
                className="flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5"
              >
                <CoverImage
                  src={h.cover}
                  alt={h.title}
                  className="h-16 w-11 shrink-0 rounded-md object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/manga/${h.mangaSlug}`}
                    className="block truncate text-sm font-bold text-fg hover:text-brand-300"
                  >
                    {h.title}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-fg-faint">
                    {h.chapterLabel} ·{" "}
                    {new Date(h.updatedAt).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <span className="mt-2 block h-1 w-full overflow-hidden rounded-full bg-line">
                    <span
                      className="block h-full rounded-full bg-brand-500"
                      style={{ width: `${Math.round((h.progress || 0) * 100)}%` }}
                    />
                  </span>
                </div>
                <Link
                  href={`/manga/${h.mangaSlug}/read/${h.chapterSlug}`}
                  className="btn-ghost shrink-0 text-xs"
                >
                  Resume
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
