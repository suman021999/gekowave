"use client";

import { useEffect, useRef, useState } from "react";

const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="288" height="412"><rect width="100%" height="100%" fill="#a8adc0"/><text x="50%" y="50%" fill="#ffffff" font-family="sans-serif" font-size="20" text-anchor="middle">no image</text></svg>`
  );

/**
 * Image with an automatic fallback: if the source CDN refuses the hot-link in
 * this browser we transparently retry through our own /api/image-proxy relay,
 * and only then give up and show a placeholder.
 */
export function CoverImage({
  src,
  alt,
  className = "",
  eager = false,
  onLoad,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  onLoad?: () => void;
}) {
  const [proxy, setProxy] = useState(false);
  const [failed, setFailed] = useState(false);
  const reportedRef = useRef(false);

  useEffect(() => {
    setProxy(false);
    setFailed(false);
    reportedRef.current = false;
  }, [src]);

  const resolved = !src
    ? PLACEHOLDER
    : failed
      ? PLACEHOLDER
      : proxy
        ? `/api/image-proxy?url=${encodeURIComponent(src)}`
        : src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolved}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      className={className}
      onLoad={() => {
        if (reportedRef.current) return;
        reportedRef.current = true;
        onLoad?.();
      }}
      onError={() => {
        if (!proxy && src) {
          setProxy(true);
          return;
        }
        if (!failed) {
          setFailed(true);
          return;
        }
        if (!reportedRef.current) {
          reportedRef.current = true;
          onLoad?.();
        }
      }}
    />
  );
}
