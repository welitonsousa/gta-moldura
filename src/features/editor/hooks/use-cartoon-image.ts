"use client";

import { useEffect, useState } from "react";
import { getCartoonImage } from "../lib/cartoon-image";

/**
 * Versão "desenho" da foto quando `enabled`. Enquanto processa, `image` é null e
 * `pending` é true (o quadro continua mostrando a foto original).
 */
export function useCartoonImage(source: HTMLImageElement | null, enabled: boolean) {
  const [done, setDone] = useState<{ source: HTMLImageElement; image: HTMLCanvasElement } | null>(
    null,
  );

  useEffect(() => {
    if (!source || !enabled) return;
    let cancelled = false;
    getCartoonImage(source)
      .then((image) => {
        if (!cancelled) setDone({ source, image });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [source, enabled]);

  const image = enabled && source && done?.source === source ? done.image : null;
  return { image, pending: Boolean(enabled && source && !image) };
}
