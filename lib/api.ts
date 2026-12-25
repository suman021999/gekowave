/**
 * Client-side data hooks. Everything here talks to our own /api/* routes,
 * which in turn fetch from mgeko.cc. No other backend is involved.
 */
"use client";

import useSWR from "swr";
import type {
  BrowseResult,
  HomePayload,
  MangaDetail,
  ReaderPayload,
} from "./types";

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body?.error) message = body.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export const swrConfig = {
  revalidateOnFocus: false,
  shouldRetryOnError: false,
  errorRetryCount: 1,
  keepPreviousData: true,
};

export function useHome() {
  return useSWR<HomePayload>("/api/home", fetcher);
}

export function useTrending(period: "1d" | "1w" | "1m") {
  return useSWR<{ items: HomePayload["trending"]["day"] }>(
    `/api/trending?period=${period}`,
    fetcher
  );
}

export interface BrowseQuery {
  q?: string;
  status?: string;
  type?: string;
  sort?: string;
  genres?: string; // comma separated
  page?: number;
}

export function buildBrowseUrl(query: BrowseQuery) {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.status) params.set("status", query.status);
  if (query.type) params.set("type", query.type);
  if (query.sort) params.set("sort", query.sort);
  if (query.genres) params.set("genres", query.genres);
  params.set("page", String(query.page ?? 1));
  return `/api/browse?${params.toString()}`;
}

export function useBrowse(query: BrowseQuery) {
  return useSWR<BrowseResult>(buildBrowseUrl(query), fetcher);
}

export function useGenres() {
  return useSWR<{ genres: { value: string; label: string }[] }>(
    "/api/genres",
    fetcher
  );
}

export function useManga(slug: string | undefined) {
  return useSWR<MangaDetail>(slug ? `/api/manga/${slug}` : null, fetcher);
}

export function useChapter(mangaSlug: string, chapterSlug: string) {
  return useSWR<ReaderPayload>(
    `/api/manga/${mangaSlug}/chapter/${chapterSlug}`,
    fetcher
  );
}
