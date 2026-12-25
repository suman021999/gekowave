"use client";

import { useCallback, useEffect, useState } from "react";
import {
  THEME_KEY,
  normaliseMode,
  resolveTheme,
  type ResolvedTheme,
  type ThemeMode,
} from "@/lib/theme-core";

export type { ThemeMode, ResolvedTheme };

/**
 * The <html> class is applied by an inline script in app/layout.tsx before
 * first paint (see lib/themeScript.ts) — this hook only keeps React state and
 * the toggle UI in sync with it afterwards.
 */
function systemPrefersDark(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return true;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function readStoredMode(): ThemeMode {
  if (typeof window === "undefined") return "auto";
  try {
    return normaliseMode(window.localStorage.getItem(THEME_KEY));
  } catch {
    return "auto";
  }
}

export function applyTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const resolved = resolveTheme(mode, systemPrefersDark());
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.dataset.theme = resolved;
  root.dataset.themeMode = mode;
}

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>("auto");
  const [resolved, setResolved] = useState<ResolvedTheme>("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readStoredMode();
    setMode(stored);
    applyTheme(stored);
    setResolved(resolveTheme(stored, systemPrefersDark()));
    setReady(true);

    // follow the OS while the user is on "auto"
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const onChange = () => {
      if (readStoredMode() !== "auto") return;
      applyTheme("auto");
      setResolved(resolveTheme("auto", systemPrefersDark()));
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const change = useCallback((next: ThemeMode) => {
    setMode(next);
    setResolved(resolveTheme(next, systemPrefersDark()));
    applyTheme(next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private mode / quota */
    }
  }, []);

  return { mode, resolved, ready, change };
}
