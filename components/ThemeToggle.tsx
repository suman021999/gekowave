"use client";

import { useTheme, type ThemeMode } from "@/lib/theme";

const OPTIONS: { id: ThemeMode; label: string; title: string }[] = [
  { id: "light", label: "Light", title: "Light theme" },
  { id: "dark", label: "Dark", title: "Dark theme" },
  { id: "auto", label: "Auto", title: "Follow the system theme" },
];

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { mode, resolved, ready, change } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className="flex items-center gap-0.5 rounded-full border border-line bg-surface2 p-0.5"
    >
      {OPTIONS.map((opt) => {
        const active = ready && mode === opt.id;
        return (
          <button
            key={opt.id}
            role="radio"
            aria-checked={active}
            title={opt.title}
            onClick={() => change(opt.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
              active
                ? "bg-brand-600 text-white shadow-glow"
                : "text-fg-muted hover:text-fg"
            }`}
          >
            <ThemeIcon mode={opt.id} resolved={resolved} />
            {!compact || opt.id === mode ? <span className="hidden sm:inline">{opt.label}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

function ThemeIcon({ mode, resolved }: { mode: ThemeMode; resolved: "light" | "dark" }) {
  const show = mode === "auto" ? resolved : mode;

  if (show === "dark") {
    return (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" strokeLinejoin="round" />
      </svg>
    );
  }

  if (show === "light") {
    return (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" stroke="none" />
    </svg>
  );
}
