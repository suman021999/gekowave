"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { Logo } from "./Logo";
import { CoverImage } from "./CoverImage";
import { ThemeToggle } from "./ThemeToggle";
import type { MangaCard } from "@/lib/types";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/browse?type=manhwa", label: "Manhwa" },
  { href: "/browse?type=manhua", label: "Manhua" },
  { href: "/browse?type=manga", label: "Manga" },
  { href: "/browse", label: "Browse" },
];

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json() as Promise<T>;
}

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const debounced = useDebounced(term, 400);
  const { data } = useSWR<{ items: MangaCard[]; totalResults: number }>(
    debounced.trim().length >= 2
      ? `/api/browse?q=${encodeURIComponent(debounced.trim())}&page=1&sort=popular_all_time`
      : null,
    fetcher
  );

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        boxRef.current?.querySelector("input")?.focus();
      }
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    setMobileNav(false);
    setOpen(false);
  }, [pathname]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = term.trim();
    if (!q) return;
    setOpen(false);
    router.push(`/browse?q=${encodeURIComponent(q)}`);
  };

  const results = data?.items ?? [];
  const inReader = pathname.includes("/read/");

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="container-x flex h-16 items-center gap-3">
        <Logo />

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = pathname === item.href.split("?")[0] && item.href === pathname;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-hover/[0.08] text-fg"
                    : "text-fg-muted hover:bg-hover/[0.05] hover:text-fg"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div ref={boxRef} className="relative ml-auto w-full max-w-sm">
          <form onSubmit={submit} role="search">
            <div className="relative">
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-faint"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                value={term}
                onChange={(e) => {
                  setTerm(e.target.value);
                  setOpen(true);
                }}
                onFocus={() => setOpen(true)}
                type="search"
                placeholder="Search manhwa, manga…"
                aria-label="Search series"
                className="field pl-9 pr-14"
              />
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line bg-surface2 px-1.5 py-0.5 text-[10px] font-semibold text-fg-faint sm:block">
                /
              </kbd>
            </div>
          </form>

          {open && term.trim().length >= 2 && (
            <div className="surface absolute left-0 right-0 top-[calc(100%+8px)] max-h-[70vh] overflow-y-auto p-2 shadow-card">
              {results.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-fg-faint">
                  No matches for “{term.trim()}”
                </p>
              ) : (
                <>
                  <ul className="space-y-1">
                    {results.slice(0, 8).map((item) => (
                      <li key={item.slug}>
                        <Link
                          href={`/manga/${item.slug}`}
                          className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-hover/[0.06]"
                        >
                          <CoverImage
                            src={item.cover}
                            alt={item.title}
                            className="h-16 w-11 shrink-0 rounded-md object-cover"
                          />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-fg">
                              {item.title}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-fg-faint">
                              {item.badge ?? "Series"}
                              {item.rating ? ` · ★ ${item.rating.toFixed(1)}` : ""}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={submit}
                    className="mt-1 w-full rounded-xl bg-hover/[0.05] py-2 text-xs font-semibold text-brand-300 transition hover:bg-hover/[0.1] hover:text-fg"
                  >
                    See all results →
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {!inReader ? <ThemeToggle compact /> : null}

        <Link href="/library" className="btn-ghost hidden shrink-0 sm:inline-flex">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 3h4a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" />
            <path d="M18 3h-2a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h2a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1Z" />
          </svg>
          Library
        </Link>

        <button
          onClick={() => setMobileNav((v) => !v)}
          aria-label="Toggle menu"
          className="btn-ghost shrink-0 p-2 lg:hidden"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            {mobileNav ? (
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </div>

      {mobileNav && (
        <div className="border-t border-line bg-bg/95 lg:hidden">
          <div className="container-x grid grid-cols-2 gap-2 py-3">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl border border-line bg-surface2 px-3 py-2.5 text-sm font-semibold text-fg"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/library"
              className="rounded-xl border border-brand-500/40 bg-brand-500/15 px-3 py-2.5 text-sm font-semibold text-fg"
            >
              My library
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

function useDebounced<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
