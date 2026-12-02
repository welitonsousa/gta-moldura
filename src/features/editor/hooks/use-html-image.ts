"use client";

import { useEffect, useState } from "react";
import { getCachedImage } from "../lib/load-image";

export function useHtmlImage(src: string | undefined): HTMLImageElement | null {
  const [loaded, setLoaded] = useState<{ src: string; img: HTMLImageElement } | null>(null);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    getCachedImage(src)
      .then((img) => {
        if (!cancelled) setLoaded({ src, img });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [src]);

  return src && loaded?.src === src ? loaded.img : null;
}
