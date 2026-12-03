import type { SlotFilter } from "@/features/templates/types";

type RGB = [number, number, number];

export function hexToRgb(hex: string): RGB {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Contraste extra antes de mapear as cores, para o resultado ficar "de ilustração". */
const CONTRAST = 1.3;

/**
 * Tabela de 256 cores: luminosidade -> cor do tritone.
 * Escuro vira `shadow`, médio vira `mid`, claro vira `highlight`.
 */
export function tritoneLut(filter: SlotFilter): Uint8ClampedArray {
  const shadow = hexToRgb(filter.shadow);
  const mid = hexToRgb(filter.mid);
  const highlight = hexToRgb(filter.highlight);
  const levels = filter.levels ?? 0;
  const lut = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    let l = Math.min(1, Math.max(0, (i / 255 - 0.5) * CONTRAST + 0.5));
    if (levels > 1) l = Math.round(l * (levels - 1)) / (levels - 1);
    const c = l < 0.5 ? mix(shadow, mid, l / 0.5) : mix(mid, highlight, (l - 0.5) / 0.5);
    lut.set(c, i * 3);
  }
  return lut;
}

/** Aplica o tritone em pixels RGBA (no lugar). */
export function applyTritone(data: Uint8ClampedArray, filter: SlotFilter): void {
  const lut = tritoneLut(filter);
  for (let i = 0; i < data.length; i += 4) {
    const lum = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    data[i] = lut[lum * 3];
    data[i + 1] = lut[lum * 3 + 1];
    data[i + 2] = lut[lum * 3 + 2];
  }
}

type Source = HTMLImageElement | HTMLCanvasElement;

const cache = new WeakMap<Source, Map<string, HTMLCanvasElement>>();

/** Versão filtrada da imagem (com cache por imagem e por filtro). */
export function getFilteredImage(image: Source, filter: SlotFilter): HTMLCanvasElement {
  const key = JSON.stringify(filter);
  let byFilter = cache.get(image);
  if (!byFilter) {
    byFilter = new Map();
    cache.set(image, byFilter);
  }
  const cached = byFilter.get(key);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = image instanceof HTMLImageElement ? image.naturalWidth : image.width;
  canvas.height = image instanceof HTMLImageElement ? image.naturalHeight : image.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return canvas;
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  applyTritone(pixels.data, filter);
  ctx.putImageData(pixels, 0, 0);
  byFilter.set(key, canvas);
  return canvas;
}
