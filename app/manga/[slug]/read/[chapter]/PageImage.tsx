"use client";

import { useEffect, useRef, useState } from "react";
import { CoverImage } from "@/components/CoverImage";

export function PageImage({
  src,
  index,
  onLoad,
  className = "",
  eager = false,
}: {
  src: string;
  index: number;
  onLoad?: () => void;
  className?: string;
  eager?: boolean;
}) {
  const [ready, setReady] = useState(false);
  const counted = useRef(false);

  useEffect(() => {
    setReady(false);
    counted.current = false;
  }, [src]);

  return (
    <div className="reader-page-slot relative bg-surface">
      {!ready ? (
        <div className="flex min-h-[260px] items-center justify-center">
          <div className="flex items-center gap-2 text-xs font-semibold text-fg-faint">
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-line border-t-brand-500" />
            page {index + 1}
          </div>
        </div>
      ) : null}
      <div className={ready ? "block" : "hidden"}>
        <CoverImage
          src={src}
          alt={`Page ${index + 1}`}
          eager={eager}
          className={className}
          onLoad={() => {
            setReady(true);
            if (counted.current) return;
            counted.current = true;
            onLoad?.();
          }}
        />
      </div>
    </div>
  );
}
