"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReaderPayload } from "@/lib/types";
import { useHistory } from "@/lib/storage";
import { prettyChapter } from "@/lib/format";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PageImage } from "./PageImage";

type Mode = "strip" | "page" | "spread";
type Paper = "dark" | "white" | "sepia";

const MODES: { id: Mode; label: string }[] = [
  { id: "strip", label: "Webtoon" },
  { id: "page", label: "Paged" },
  { id: "spread", label: "Double" },
];

const PAPERS: { id: Paper; label: string }[] = [
  { id: "dark", label: "Dark" },
  { id: "white", label: "White" },
  { id: "sepia", label: "Sepia" },
];

function chapterTitle(slug: string, fallback: string) {
  return prettyChapter(fallback, slug);
}

export function ReaderClient({ payload }: { payload: ReaderPayload }) {
  const router = useRouter();
  const { push, setProgress } = useHistory();

  const [mode, setMode] = useState<Mode>("strip");
  const [paper, setPaper] = useState<Paper>("dark");
  const [width, setWidth] = useState(72);
  const [gap, setGap] = useState(true);
  const [pageIndex, setPageIndex] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [autoScroll, setAutoScroll] = useState(false);

  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scrollTimer = useRef<number | null>(null);

  const { title, mangaSlug, chapterSlug, chapterLabel, pages, prev, next, chapters, cover } =
    payload;
  const chapterName = chapterTitle(chapterSlug, chapterLabel);

  const currentIndex = useMemo(
    () => chapters.findIndex((c) => c.slug === chapterSlug),
    [chapters, chapterSlug]
  );

  /* ------------------------------ history ------------------------------ */
  useEffect(() => {
    push({
      mangaSlug,
      title,
      cover,
      chapterSlug,
      chapterLabel: chapterName,
      progress: 0,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapterSlug]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setPageIndex(0);
    setLoaded(0);
  }, [chapterSlug]);

  /* ---------------------------- progress bar ---------------------------- */
  useEffect(() => {
    function onScroll() {
      if (mode !== "strip") return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setProgress(chapterSlug, ratio);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [chapterSlug, mode, setProgress]);

  /* ------------------------- which page is visible ----------------------- */
  useEffect(() => {
    if (mode === "strip") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(idx)) setPageIndex(idx);
          }
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    pageRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [mode, pages.length]);

  /* ------------------------------ keyboard ------------------------------ */
  const goPrev = useCallback(() => {
    if (prev) router.push(`/manga/${mangaSlug}/read/${prev}`);
  }, [prev, router, mangaSlug]);

  const goNext = useCallback(() => {
    if (next) router.push(`/manga/${mangaSlug}/read/${next}`);
  }, [next, router, mangaSlug]);

  const stepPage = (delta: number) => {
    const step = mode === "spread" ? 2 : 1;
    const nextIndex = pageIndex + delta;
    if (nextIndex < 0) {
      if (prev) goPrev();
      return;
    }
    if (nextIndex >= pages.length) {
      if (next) goNext();
      return;
    }
    setPageIndex(Math.max(0, Math.min(pages.length - step, nextIndex)));
  };

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

      if (mode === "strip") {
        if (e.key === "ArrowLeft" && prev) goPrev();
        if (e.key === "ArrowRight" && next) goNext();
        return;
      }

      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        stepPage(mode === "spread" ? 2 : 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        stepPage(mode === "spread" ? -2 : -1);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, pageIndex, prev, next, goPrev, goNext]);

  useEffect(() => {
    if (mode === "strip") return;
    pageRefs.current[pageIndex]?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [pageIndex, mode]);

  /* ------------------------------ auto-scroll ---------------------------- */
  useEffect(() => {
    if (!autoScroll || mode !== "strip") return;
    const id = window.setInterval(() => window.scrollBy({ top: 2, behavior: "auto" }), 16);
    return () => window.clearInterval(id);
  }, [autoScroll, mode]);

  /* ------------------------------ chrome -------------------------------- */
  useEffect(() => {
    function onScroll() {
      setChromeVisible(false);
      if (scrollTimer.current) window.clearTimeout(scrollTimer.current);
      scrollTimer.current = window.setTimeout(() => setChromeVisible(true), 900);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const containerStyle =
    mode === "strip"
      ? { maxWidth: `${width}%` }
      : { maxWidth: mode === "spread" ? "96%" : `${width}%` };

  const onImageLoad = () => setLoaded((n) => n + 1);
  const loadPct = pages.length ? Math.round((loaded / pages.length) * 100) : 0;

  // `dark` on the root keeps the reading chrome dark by design; the site-wide
  // theme toggle only affects the rest of the app (and the paper backdrop here).
  return (
    <div className="dark min-h-dvh" data-reader-paper={paper}>
      {/* top bar */}
      <div
        className={`fixed inset-x-0 top-16 z-40 border-b border-line bg-bg/90 backdrop-blur transition-transform duration-300 ${
          chromeVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="container-x flex h-14 items-center gap-3">
          <Link href={`/manga/${mangaSlug}`} className="btn-ghost shrink-0 px-3">
            ← Series
          </Link>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-fg">{title}</p>
            <p className="truncate text-xs text-fg-faint">{chapterName}</p>
          </div>

          <select
            value={chapterSlug}
            onChange={(e) => router.push(`/manga/${mangaSlug}/read/${e.target.value}`)}
            className="field hidden max-w-[220px] sm:block"
            aria-label="Jump to chapter"
          >
            {chapters.length === 0 ? <option value={chapterSlug}>{chapterName}</option> : null}
            {chapters.map((c) => (
              <option key={c.slug} value={c.slug}>
                {chapterTitle(c.slug, c.title)}
              </option>
            ))}
          </select>

          <ThemeToggle compact />

          <button
            onClick={() => setSettingsOpen((v) => !v)}
            className={`btn-ghost shrink-0 p-2 ${settingsOpen ? "ring-1 ring-brand-500/60" : ""}`}
            aria-label="Reader settings"
            title="Reader settings"
          >
            {/* gear (settings) — deliberately not sun/gear-rays, which read as theme buttons */}
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path
                d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </button>
        </div>

        {settingsOpen ? (
          <div className="border-t border-line bg-surface">
            <div className="container-x flex flex-wrap items-center gap-x-8 gap-y-4 py-4">
              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-fg-faint">Mode</p>
                <div className="flex gap-1 rounded-xl border border-line bg-surface2 p-1">
                  {MODES.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMode(m.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        mode === m.id ? "bg-brand-600 text-white" : "text-fg-muted hover:text-fg"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-fg-faint">
                  Backdrop
                </p>
                <div className="flex gap-1 rounded-xl border border-line bg-surface2 p-1">
                  {PAPERS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setPaper(p.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        paper === p.id ? "bg-brand-600 text-white" : "text-fg-muted hover:text-fg"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-w-[180px] flex-1">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-fg-faint">
                  Page width · {width}%
                </p>
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="w-full accent-brand-500"
                />
              </div>

              {mode === "strip" ? (
                <>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-fg">
                    <input
                      type="checkbox"
                      checked={gap}
                      onChange={(e) => setGap(e.target.checked)}
                      className="h-4 w-4 accent-brand-500"
                    />
                    Gap between pages
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-fg">
                    <input
                      type="checkbox"
                      checked={autoScroll}
                      onChange={(e) => setAutoScroll(e.target.checked)}
                      className="h-4 w-4 accent-brand-500"
                    />
                    Auto-scroll
                  </label>
                </>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {/* progress */}
      <div className="fixed inset-x-0 top-16 z-30 h-0.5 bg-transparent">
        <div
          className="h-full bg-brand-500 transition-[width] duration-200"
          style={{
            width: `${mode === "strip" ? loadPct : ((pageIndex + 1) / pages.length) * 100}%`,
          }}
        />
      </div>

      {/* pages */}
      <div className="mx-auto px-0 pb-28 pt-32" style={containerStyle}>
        {mode === "strip" ? (
          <div className={`reader-strip ${gap ? "space-y-2" : ""}`}>
            {pages.map((src, i) => (
              <PageImage key={`${chapterSlug}-${i}`} src={src} index={i} onLoad={onImageLoad} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {pages.map((src, i) => {
              if (mode === "spread" && i % 2 === 1) return null;
              const second = mode === "spread" ? pages[i + 1] : null;
              return (
                <div
                  key={`${chapterSlug}-${i}`}
                  data-index={i}
                  ref={(el) => {
                    pageRefs.current[i] = el;
                  }}
                  className="flex justify-center gap-1"
                >
                  <PageImage
                    src={src}
                    index={i}
                    onLoad={onImageLoad}
                    eager={i < 2}
                    className="max-h-[85vh] w-auto max-w-full"
                  />
                  {second ? (
                    <PageImage
                      src={second}
                      index={i + 1}
                      onLoad={onImageLoad}
                      className="max-h-[85vh] w-auto max-w-full"
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        )}

        {/* end of chapter */}
        <div className="surface mx-auto mt-8 max-w-lg p-6 text-center">
          {loaded < pages.length ? (
            <p className="text-xs text-fg-faint">
              Loaded {loaded}/{pages.length} pages…
            </p>
          ) : (
            <p className="text-xs uppercase tracking-widest text-brand-300">End of chapter</p>
          )}
          <p className="mt-2 text-lg font-extrabold text-fg">{chapterName}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button onClick={goPrev} disabled={!prev} className="btn-ghost">
              ← Previous
            </button>
            <Link href={`/manga/${mangaSlug}`} className="btn-ghost">
              Chapter list
            </Link>
            <button onClick={goNext} disabled={!next} className="btn-primary">
              {next ? "Next chapter →" : "Latest chapter"}
            </button>
          </div>
          {!next ? (
            <p className="mt-3 text-xs text-fg-faint">
              You are on the newest chapter of {title}.
            </p>
          ) : null}
        </div>
      </div>

      {/* bottom nav */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/90 backdrop-blur transition-transform duration-300 ${
          chromeVisible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="container-x flex h-14 items-center gap-3">
          <button onClick={goPrev} disabled={!prev} className="btn-ghost flex-1 sm:flex-none">
            ← Prev
          </button>

          {mode !== "strip" ? (
            <p className="mx-auto text-xs font-semibold text-fg-muted">
              {pageIndex + 1} / {pages.length}
            </p>
          ) : (
            <p className="mx-auto hidden text-xs font-semibold text-fg-faint sm:block">
              {currentIndex >= 0 && chapters.length
                ? `Chapter ${chapters.length - currentIndex} of ${chapters.length}`
                : `${pages.length} pages`}
            </p>
          )}

          <select
            value={chapterSlug}
            onChange={(e) => router.push(`/manga/${mangaSlug}/read/${e.target.value}`)}
            className="field hidden max-w-[200px] md:block"
            aria-label="Jump to chapter (bottom)"
          >
            {chapters.map((c) => (
              <option key={c.slug} value={c.slug}>
                {chapterTitle(c.slug, c.title)}
              </option>
            ))}
          </select>

          <button onClick={goNext} disabled={!next} className="btn-primary flex-1 sm:flex-none">
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}
