"use client";

import { useEffect, useState } from "react";

/**
 * O canvas não espera as fontes carregarem: se desenhar antes, usa a fonte reserva.
 * Este hook força o carregamento e avisa quando o texto pode ser redesenhado.
 */
export function useFontsReady(families: string[]): boolean {
  const [ready, setReady] = useState(false);
  const key = families.join("|");

  useEffect(() => {
    let cancelled = false;
    const list = key.split("|").filter(Boolean);
    Promise.all(list.map((f) => document.fonts.load(`48px ${f}`)))
      .catch(() => undefined)
      .then(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  return ready;
}
