import type { FrameTemplate, TextDef } from "@/features/templates/types";
import type { TextState } from "../store/types";

/** Estilo dos textos que o usuário adiciona: branco com contorno preto. */
export const NEW_TEXT_DEF: TextDef = {
  id: "new",
  label: "Texto",
  defaultContent: "Novo texto",
  font: "logo",
  fontSize: 96,
  color: "#ffffff",
  x: 0,
  y: 0,
  width: 900,
  align: "center",
  stroke: { color: "#000000", width: 6 },
};

/** Cor inicial do contorno de textos que não têm contorno na capa. */
const DEFAULT_STROKE_COLOR = "#000000";

/** Estado inicial de um texto da moldura: mesma posição, fonte, cor e tamanho da capa. */
export function textStateFromDef(def: TextDef): TextState {
  return {
    id: def.id,
    templateId: def.id,
    label: def.label,
    content: def.defaultContent,
    visible: def.visibleByDefault !== false,
    color: def.color,
    fontSize: def.fontSize,
    font: def.font,
    x: def.x + def.width / 2,
    y: def.y,
    curve: def.bend ?? 0,
    strokeColor: def.stroke?.color ?? DEFAULT_STROKE_COLOR,
    strokeWidth: def.stroke?.width ?? 0,
  };
}

/** Texto novo, centralizado no canvas. `existing` evita repetir ids e nomes. */
export function createTextState(template: FrameTemplate, existing: TextState[]): TextState {
  const ids = new Set(existing.map((t) => t.id));
  let n = existing.filter((t) => !t.templateId).length + 1;
  while (ids.has(`user-${n}`)) n++;
  const def = NEW_TEXT_DEF;
  return {
    id: `user-${n}`,
    label: `Texto ${n}`,
    content: def.defaultContent,
    visible: true,
    color: def.color,
    fontSize: def.fontSize,
    font: def.font,
    x: template.canvas.width / 2,
    y: Math.round(template.canvas.height / 2 - def.fontSize / 2),
    curve: 0,
    strokeColor: def.stroke!.color,
    strokeWidth: def.stroke!.width,
  };
}

/** Definição de origem do texto: a da moldura, ou o estilo de texto novo. */
export function baseTextDef(template: FrameTemplate, state: TextState): TextDef {
  return template.texts.find((t) => t.id === state.templateId) ?? NEW_TEXT_DEF;
}

/**
 * Junta a definição de origem com o que o usuário mudou (fonte e posição), para o
 * canvas desenhar como um texto da moldura qualquer. A arte fixa e as curvas acompanham
 * o deslocamento; a arte só vale com a fonte original.
 */
export function resolveTextDef(template: FrameTemplate, state: TextState): TextDef {
  const base = baseTextDef(template, state);
  const dx = state.x - (base.x + base.width / 2);
  const dy = state.y - base.y;
  const sameFont = state.font === base.font;
  // A arte já vem com o contorno da capa desenhado: outro contorno usa a fonte.
  const sameStroke =
    state.strokeWidth === (base.stroke?.width ?? 0) &&
    (state.strokeWidth === 0 ||
      state.strokeColor.toLowerCase() === (base.stroke?.color ?? "").toLowerCase());
  const shift = (c: NonNullable<TextDef["curve"]>): TextDef["curve"] => [
    c[0] + dx,
    c[1] + dy,
    c[2] + dx,
    c[3] + dy,
    c[4] + dx,
    c[5] + dy,
  ];

  return {
    ...base,
    id: state.id,
    label: state.label,
    font: state.font,
    x: base.x + dx,
    y: base.y + dy,
    // O ajuste de largura foi medido para a fonte original; outra fonte usa a largura natural.
    scaleX: sameFont ? base.scaleX : undefined,
    stroke:
      state.strokeWidth > 0 ? { color: state.strokeColor, width: state.strokeWidth } : undefined,
    art:
      sameFont && sameStroke && base.art
        ? { ...base.art, x: base.art.x + dx, y: base.art.y + dy }
        : undefined,
    curve: base.curve ? shift(base.curve) : undefined,
  };
}

export type Curve = NonNullable<TextDef["curve"]>;

/** Curvatura máxima: na ponta do controle, a flecha do arco é 30% da largura do texto. */
export const MAX_BEND_SAGITTA = 0.3;

/**
 * Arco (curva quadrática) para um texto curvado pelo usuário.
 * `bend` vai de -100 (curva para baixo, como um sorriso) a 100 (arco para cima, como o
 * "San Andreas"); 0 é reto. O arco fica centralizado em `midY`: o meio sobe metade da
 * flecha e as pontas descem a outra metade, para o texto não "fugir" do lugar.
 */
export function bendCurve(centerX: number, midY: number, chord: number, bend: number): Curve {
  const sagitta = (bend / 100) * MAX_BEND_SAGITTA * chord;
  const endY = midY + sagitta / 2;
  // Numa quadrática, o ponto do meio fica na metade do caminho até o controle.
  return [centerX - chord / 2, endY, centerX, endY - 2 * sagitta, centerX + chord / 2, endY];
}

/** Ponto e ângulo (radianos) da curva em `t` (0 a 1). */
export function curvePointAt([x0, y0, cx, cy, x1, y1]: Curve, t: number) {
  const u = 1 - t;
  return {
    x: u * u * x0 + 2 * u * t * cx + t * t * x1,
    y: u * u * y0 + 2 * u * t * cy + t * t * y1,
    angle: Math.atan2(2 * u * (cy - y0) + 2 * t * (y1 - cy), 2 * u * (cx - x0) + 2 * t * (x1 - cx)),
  };
}
