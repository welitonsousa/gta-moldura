import type { DecorationDef, FrameTemplate, Rect, SlotDef, TextDef } from "./types";

/**
 * Regras de desenho compartilhadas pelo editor (Konva) e pela prévia (SVG),
 * para os dois mostrarem exatamente a mesma coisa.
 */

export type OverElement =
  { kind: "decoration"; def: DecorationDef } | { kind: "text"; def: TextDef };

const DEFAULT_TEXT_Z = 10;
const DEFAULT_DECORATION_Z = 0;

/** z de um texto da moldura. */
export function textZ(def: TextDef): number {
  return def.z ?? DEFAULT_TEXT_Z;
}

/** Textos da moldura na ordem de desenho (z, depois a ordem do arquivo). */
export function textsInDrawOrder(template: FrameTemplate): TextDef[] {
  return template.texts
    .map((def, order) => ({ def, order }))
    .sort((a, b) => textZ(a.def) - textZ(b.def) || a.order - b.order)
    .map(({ def }) => def);
}

/**
 * Elementos desenhados por cima das fotos, já na ordem certa (estável para z iguais).
 *
 * Com `texts` (a lista editada pelo usuário), os textos são desenhados na ordem da lista,
 * em bloco: decorações com z menor que o do primeiro texto da moldura ficam atrás deles,
 * as demais ficam na frente.
 */
export function overElements(template: FrameTemplate, texts?: TextDef[]): OverElement[] {
  const decorations = (template.decorations ?? [])
    .filter((d) => d.layer === "over")
    .map((def, order) => ({ def, order, z: def.z ?? DEFAULT_DECORATION_Z }))
    .sort((a, b) => a.z - b.z || a.order - b.order);

  if (texts) {
    const textLayerZ = Math.min(DEFAULT_TEXT_Z, ...template.texts.map(textZ));
    const asDecoration = ({ def }: { def: DecorationDef }): OverElement => ({
      kind: "decoration",
      def,
    });
    return [
      ...decorations.filter((d) => d.z < textLayerZ).map(asDecoration),
      ...texts.map((def): OverElement => ({ kind: "text", def })),
      ...decorations.filter((d) => d.z >= textLayerZ).map(asDecoration),
    ];
  }

  const items: Array<OverElement & { z: number; order: number }> = [
    ...decorations.map(({ def, z, order }) => ({ kind: "decoration" as const, def, z, order })),
    ...template.texts.map((def, order) => ({
      kind: "text" as const,
      def,
      z: textZ(def),
      order: 1000 + order,
    })),
  ];
  return items
    .sort((a, b) => a.z - b.z || a.order - b.order)
    .map(({ kind, def }) => ({ kind, def }) as OverElement);
}

export function underDecorations(template: FrameTemplate): DecorationDef[] {
  return (template.decorations ?? []).filter((d) => d.layer === "under");
}

export function polygonBounds(points: number[]): Rect {
  const xs = points.filter((_, i) => i % 2 === 0);
  const ys = points.filter((_, i) => i % 2 === 1);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y };
}

/** Caixa que envolve a decoração, em coordenadas do canvas. */
export function decorationBounds(d: DecorationDef): Rect {
  return d.shape === "polygon" ? polygonBounds(d.points) : d;
}

/** Mostra a arte fixa do texto enquanto ele estiver com o conteúdo e a cor padrão. */
export function textUsesArt(def: TextDef, content: string, color: string): boolean {
  return (
    Boolean(def.art) &&
    content === def.defaultContent &&
    color.toLowerCase() === def.color.toLowerCase()
  );
}

/** Usa o degradê do texto enquanto o usuário não trocar a cor padrão. */
export function textUsesGradient(def: TextDef, currentColor: string): boolean {
  return Boolean(def.gradient) && currentColor.toLowerCase() === def.color.toLowerCase();
}

/**
 * Cor do quadro vazio. Quadros com filtro mostram o meio-tom do filtro, para a moldura
 * vazia já ter as cores da capa (ex.: vermelhos, verdes e azuis do GTA III).
 */
export function slotPlaceholder(template: FrameTemplate, slot: SlotDef) {
  return slot.filter
    ? { fill: slot.filter.mid, text: slot.filter.highlight }
    : { fill: template.slotStyle.placeholderFill, text: template.slotStyle.placeholderTextColor };
}

type Curve = [number, number, number, number, number, number];

/** Dados de path SVG (usados pelo Konva e pela prévia) para uma curva quadrática. */
export function curvePath([x0, y0, cx, cy, x1, y1]: Curve): string {
  return `M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`;
}

/** Comprimento aproximado da curva (soma de segmentos curtos). */
export function curveLength([x0, y0, cx, cy, x1, y1]: Curve, steps = 64): number {
  const at = (t: number) => ({
    x: (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t ** 2 * x1,
    y: (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t ** 2 * y1,
  });
  let length = 0;
  let prev = at(0);
  for (let i = 1; i <= steps; i++) {
    const p = at(i / steps);
    length += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return length;
}

/** Parte da curva que o texto pode ocupar (o resto é margem nas pontas da faixa). */
export const CURVE_TEXT_FILL = 0.86;
