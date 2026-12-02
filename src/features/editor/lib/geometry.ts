export interface Size {
  width: number;
  height: number;
}

export interface ImageFit {
  /** Posição e tamanho da imagem, relativos ao canto superior esquerdo do espaço. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Deslocamento normalizado, já limitado para a imagem sempre cobrir o espaço. */
  offsetX: number;
  offsetY: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 5;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Escala mínima para a imagem cobrir todo o espaço (como `object-fit: cover`). */
export function coverScale(image: Size, box: Size): number {
  return Math.max(box.width / image.width, box.height / image.height);
}

/**
 * Calcula onde desenhar a imagem dentro do espaço.
 * `offset` é o deslocamento a partir da posição centralizada; ele é limitado
 * para nunca aparecer uma borda vazia.
 */
export function fitImage(
  image: Size,
  box: Size,
  zoom: number,
  offsetX: number,
  offsetY: number,
): ImageFit {
  const scale = coverScale(image, box) * clamp(zoom, MIN_ZOOM, MAX_ZOOM);
  const width = image.width * scale;
  const height = image.height * scale;
  const baseX = (box.width - width) / 2;
  const baseY = (box.height - height) / 2;
  const x = clamp(baseX + offsetX, box.width - width, 0);
  const y = clamp(baseY + offsetY, box.height - height, 0);
  return { x, y, width, height, offsetX: x - baseX, offsetY: y - baseY };
}

/** Converte uma posição arrastada (canto da imagem) de volta para offset limitado. */
export function offsetFromPosition(
  image: Size,
  box: Size,
  zoom: number,
  x: number,
  y: number,
): ImageFit {
  const centered = fitImage(image, box, zoom, 0, 0);
  return fitImage(image, box, zoom, x - centered.x, y - centered.y);
}
