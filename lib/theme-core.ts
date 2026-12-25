/**
 * Pure theme helpers, shared by the client hook (lib/theme.ts) and the
 * pre-paint inline script (lib/themeScript.ts). No React, no DOM.
 */

export type ThemeMode = "light" | "dark" | "auto";
export type ResolvedTheme = "light" | "dark";

export const THEME_KEY = "gekowave:theme:v1";
export const THEME_MODES: ThemeMode[] = ["light", "dark", "auto"];

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "auto";
}

/** Anything we don't recognise (missing, corrupt, an old value) means "auto". */
export function normaliseMode(value: unknown): ThemeMode {
  return isThemeMode(value) ? value : "auto";
}

/** "auto" defers to the OS; the explicit choices win. */
export function resolveTheme(mode: ThemeMode, systemPrefersDark: boolean): ResolvedTheme {
  if (mode === "auto") return systemPrefersDark ? "dark" : "light";
  return mode;
}
