"use client";

import { useMemo, useState } from "react";
import { SITE } from "@/lib/config";

const TOPICS = [
  { value: "bug", label: "Something is broken" },
  { value: "series", label: "A series or chapter is wrong / missing" },
  { value: "idea", label: "Feature idea" },
  { value: "delist", label: "Please stop linking to a series" },
  { value: "other", label: "Something else" },
];

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(TOPICS[0].value);
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);
  const [copied, setCopied] = useState(false);

  const subject = `[GekoWave] ${TOPICS.find((t) => t.value === topic)?.label ?? "Contact"}`;

  const body = useMemo(
    () =>
      [
        message.trim(),
        "",
        "---",
        name.trim() ? `Name: ${name.trim()}` : null,
        email.trim() ? `Reply to: ${email.trim()}` : null,
        `Sent from: ${typeof window === "undefined" ? "" : window.location.href}`,
      ]
        .filter((line) => line !== null)
        .join("\n"),
    [message, name, email]
  );

  const mailto = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpened(true);
    window.location.href = mailto;
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <form onSubmit={submit} className="surface space-y-4 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-fg-faint">
            Your name
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Optional"
            className="field"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-fg-faint">
            Reply-to email
          </span>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="you@example.com"
            className="field"
          />
        </label>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-fg-faint">
          What is it about?
        </span>
        <select value={topic} onChange={(e) => setTopic(e.target.value)} className="field">
          {TOPICS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-fg-faint">
          Message
        </span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={6}
          placeholder="Tell us what happened — for broken series or chapters, include the series name and chapter number."
          className="field resize-y"
        />
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={message.trim().length < 5} className="btn-primary">
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18v12H3z" />
            <path d="m3 7 9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Open in your mail app
        </button>

        <button type="button" onClick={copy} className="btn-ghost">
          {copied ? "Copied ✓" : `Copy ${SITE.contactEmail}`}
        </button>
      </div>

      <p className="text-xs leading-relaxed text-fg-faint">
        There is no backend here, so this form hands your message to your own mail client instead of
        storing it on a server. Nothing is sent until you hit send there. Prefer to write it
        yourself?{" "}
        <a
          href={`mailto:${SITE.contactEmail}`}
          className="font-semibold text-brand-300 underline-offset-4 hover:underline"
        >
          {SITE.contactEmail}
        </a>
      </p>

      {opened ? (
        <p className="rounded-xl border border-line bg-surface2 p-3 text-xs text-fg-muted">
          Your mail app should have opened with the message ready. If it didn&apos;t, copy the
          address above and send it directly.
        </p>
      ) : null}
    </form>
  );
}
