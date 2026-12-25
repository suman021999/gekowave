import type { Config } from "tailwindcss";

/**
 * Colours are defined as CSS variables (space separated channels so Tailwind's
 * opacity modifiers keep working) and flipped by the `dark` class on <html>.
 * See app/globals.css for the two palettes.
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /* surfaces */
        bg: "rgb(var(--c-bg) / <alpha-value>)",
        surface: "rgb(var(--c-surface) / <alpha-value>)",
        surface2: "rgb(var(--c-surface-2) / <alpha-value>)",
        line: "rgb(var(--c-line) / <alpha-value>)",
        /* text */
        fg: "rgb(var(--c-fg) / <alpha-value>)",
        "fg-muted": "rgb(var(--c-fg-muted) / <alpha-value>)",
        "fg-faint": "rgb(var(--c-fg-faint) / <alpha-value>)",
        /* interaction */
        hover: "rgb(var(--c-hover) / <alpha-value>)",
        /* static dark scale — used over cover art, which sits on a dark scrim */
        ink: {
          950: "#08080c",
          900: "#0d0e14",
          850: "#12131b",
          800: "#171924",
          700: "#1f2231",
          600: "#2a2e42",
        },
        /* brand */
        brand: {
          100: "rgb(var(--c-brand-100) / <alpha-value>)",
          200: "rgb(var(--c-brand-200) / <alpha-value>)",
          300: "rgb(var(--c-brand-300) / <alpha-value>)",
          400: "rgb(var(--c-brand-400) / <alpha-value>)",
          500: "rgb(var(--c-brand-500) / <alpha-value>)",
          600: "rgb(var(--c-brand-600) / <alpha-value>)",
          700: "rgb(var(--c-brand-700) / <alpha-value>)",
        },
        accent: "rgb(var(--c-accent) / <alpha-value>)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        glow: "0 0 0 1px rgb(var(--c-brand-500) / 0.35), 0 10px 34px rgb(var(--c-brand-600) / 0.28)",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Inter",
          "Arial",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
