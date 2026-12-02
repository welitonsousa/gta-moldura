import type { Rect, SlotDef } from "./types";

/** Célula de grade: coluna, linha, quantas colunas ocupa, quantas linhas ocupa. */
export type GridCell = [col: number, row: number, colSpan?: number, rowSpan?: number];

/**
 * Gera espaços de foto a partir de uma grade, para não ter que calcular coordenadas na mão.
 * Os ids seguem a ordem das células: slot-1, slot-2, ...
 */
export function gridSlots(
  area: Rect,
  cols: number,
  rows: number,
  gap: number,
  cells: GridCell[],
): SlotDef[] {
  const cellW = (area.width - gap * (cols - 1)) / cols;
  const cellH = (area.height - gap * (rows - 1)) / rows;

  return cells.map(([col, row, colSpan = 1, rowSpan = 1], i) => ({
    id: `slot-${i + 1}`,
    x: Math.round(area.x + col * (cellW + gap)),
    y: Math.round(area.y + row * (cellH + gap)),
    width: Math.round(cellW * colSpan + gap * (colSpan - 1)),
    height: Math.round(cellH * rowSpan + gap * (rowSpan - 1)),
  }));
}

/** Converte um ângulo em pontos inicial e final de gradiente dentro de um retângulo. */
export function gradientPoints(angle: number, width: number, height: number) {
  const rad = (angle * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  // Meia projeção do retângulo na direção do gradiente: cobre a área inteira.
  const half = (Math.abs(dx) * width + Math.abs(dy) * height) / 2;
  const cx = width / 2;
  const cy = height / 2;
  return {
    start: { x: cx - dx * half, y: cy - dy * half },
    end: { x: cx + dx * half, y: cy + dy * half },
  };
}
