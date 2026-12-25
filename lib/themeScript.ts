import { THEME_KEY } from "@/lib/theme-core";

/**
 * Runs before first paint so the page never flashes the wrong palette.
 * Deliberately tiny, dependency-free, and a mirror of lib/theme-core.ts:
 *   stored = localStorage["gekowave:theme:v1"] || "auto"
 *   dark   = stored === "dark" || (stored === "auto" && OS prefers dark)
 */
export const themeInitScript = `(function(){try{var m=localStorage.getItem(${JSON.stringify(
  THEME_KEY
)});if(m!=="light"&&m!=="dark"&&m!=="auto"){m="auto"}var d=m==="dark"||(m==="auto"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.dataset.theme=d?"dark":"light";e.dataset.themeMode=m}catch(_){}})();`;
