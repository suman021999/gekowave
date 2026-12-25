"use client";

/**
 * All personal data (library + reading progress) lives in the browser only.
 * There is no backend to store it against.
 */
import { useCallback, useEffect, useState } from "react";

const BOOKMARKS_KEY = "gekowave:bookmarks:v1";
const HISTORY_KEY = "gekowave:history:v1";

export interface Bookmark {
  slug: string;
  title: string;
  cover: string;
  addedAt: number;
  /** chapter slug the user was reading when they bookmarked */
  chapterSlug?: string;
  chapterLabel?: string;
}

export interface HistoryEntry {
  mangaSlug: string;
  title: string;
  cover: string;
  chapterSlug: string;
  chapterLabel: string;
  updatedAt: number;
  /** 0..1 position in the chapter, used for "resume" */
  progress: number;
}

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("gekowave:storage", { detail: { key } }));
  } catch {
    /* private mode / quota - ignore */
  }
}

function useLocalStore<T>(key: string, fallback: T) {
  const [state, setState] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(read(key, fallback));
    setReady(true);

    const sync = () => setState(read(key, fallback));
    window.addEventListener("gekowave:storage", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("gekowave:storage", sync);
      window.removeEventListener("storage", sync);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const set = useCallback(
    (updater: (prev: T) => T) => {
      setState((prev) => {
        const next = updater(prev);
        write(key, next);
        return next;
      });
    },
    [key]
  );

  return [state, set, ready] as const;
}

/* ------------------------------ bookmarks ------------------------------ */

export function useBookmarks() {
  const [items, setItems, ready] = useLocalStore<Bookmark[]>(BOOKMARKS_KEY, []);

  const has = useCallback((slug: string) => items.some((b) => b.slug === slug), [items]);

  const toggle = useCallback(
    (entry: Omit<Bookmark, "addedAt">) => {
      setItems((prev) => {
        const exists = prev.some((b) => b.slug === entry.slug);
        if (exists) return prev.filter((b) => b.slug !== entry.slug);
        return [{ ...entry, addedAt: Date.now() }, ...prev].slice(0, 300);
      });
    },
    [setItems]
  );

  const update = useCallback(
    (slug: string, patch: Partial<Bookmark>) => {
      setItems((prev) => prev.map((b) => (b.slug === slug ? { ...b, ...patch } : b)));
    },
    [setItems]
  );

  const remove = useCallback(
    (slug: string) => setItems((prev) => prev.filter((b) => b.slug !== slug)),
    [setItems]
  );

  const clear = useCallback(() => setItems(() => []), [setItems]);

  return { items, ready, has, toggle, update, remove, clear };
}

/* -------------------------------- history ------------------------------ */

export function useHistory() {
  const [items, setItems, ready] = useLocalStore<HistoryEntry[]>(HISTORY_KEY, []);

  const push = useCallback(
    (entry: Omit<HistoryEntry, "updatedAt">) => {
      setItems((prev) => {
        const rest = prev.filter((h) => h.chapterSlug !== entry.chapterSlug);
        return [{ ...entry, updatedAt: Date.now() }, ...rest].slice(0, 60);
      });
    },
    [setItems]
  );

  const setProgress = useCallback(
    (chapterSlug: string, progress: number) => {
      setItems((prev) =>
        prev.map((h) => (h.chapterSlug === chapterSlug ? { ...h, progress } : h))
      );
    },
    [setItems]
  );

  const clear = useCallback(() => setItems(() => []), [setItems]);

  return { items, ready, push, setProgress, clear };
}
