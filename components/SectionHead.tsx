import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHead({
  icon,
  title,
  subtitle,
  href,
  action,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  href?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      {icon ? (
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow">
          {icon}
        </span>
      ) : null}
      <div className="min-w-0">
        <h2 className="text-lg font-extrabold tracking-tight text-fg sm:text-xl">{title}</h2>
        {subtitle ? <p className="text-xs text-fg-faint">{subtitle}</p> : null}
      </div>
      <div className="ml-auto flex items-center gap-2">
        {action}
        {href ? (
          <Link
            href={href}
            className="rounded-full border border-line bg-surface2 px-3.5 py-1.5 text-xs font-bold text-brand-300 transition hover:border-brand-500/60 hover:text-fg"
          >
            View all →
          </Link>
        ) : null}
      </div>
    </div>
  );
}
