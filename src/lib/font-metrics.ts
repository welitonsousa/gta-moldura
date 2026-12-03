import type { FontKey } from "@/features/templates/types";

/**
 * Métricas verticais das fontes (fração do tamanho), medidas no navegador com
 * `measureText("M").fontBoundingBoxAscent/Descent`.
 *
 * O Konva posiciona a linha de base em `y + tamanho * (0.5 + (ascent - descent) / 2)`.
 * A prévia em SVG usa a mesma conta, para os dois ficarem idênticos.
 * Se trocar uma fonte, meça de novo e atualize aqui.
 */
export const fontMetrics: Record<FontKey, { ascent: number; descent: number }> = {
  anton: { ascent: 1.18, descent: 0.33 },
  oswald: { ascent: 1.19, descent: 0.29 },
  pacifico: { ascent: 1.3, descent: 0.45 },
  bebas: { ascent: 0.9, descent: 0.3 },
  logo: { ascent: 0.84, descent: 0.27 },
  script: { ascent: 0.98, descent: 0.42 },
  blackletter: { ascent: 0.747, descent: 0.278 },
  slab: { ascent: 1.04, descent: 0.33 },
};

/** Distância do topo da caixa do texto até a linha de base, como o Konva calcula. */
export function baselineOffset(font: FontKey, fontSize: number): number {
  const { ascent, descent } = fontMetrics[font];
  return fontSize * (0.5 + (ascent - descent) / 2);
}

/**
 * Altura da letra mais alta (ex.: "d", "t", maiúsculas) como fração do tamanho da fonte.
 * Usada para o texto substituto ter a mesma altura de letra que a arte original.
 */
export const fontAscender: Record<FontKey, number> = {
  anton: 0.88,
  oswald: 0.81,
  pacifico: 0.75,
  bebas: 0.7,
  logo: 0.64,
  script: 0.75,
  blackletter: 0.743,
  slab: 0.78,
};
