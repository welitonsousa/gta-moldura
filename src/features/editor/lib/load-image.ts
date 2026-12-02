import type { SlotImage } from "../store/types";

/** Imagens maiores que isso são reduzidas para economizar memória no celular. */
const MAX_SIDE = 3000;

export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Não foi possível abrir a imagem."));
    img.src = src;
  });
}

async function downscale(img: HTMLImageElement, type: string): Promise<Blob> {
  const ratio = MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * ratio);
  canvas.height = Math.round(img.naturalHeight * ratio);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const outType = type === "image/png" ? "image/png" : "image/jpeg";
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Falha ao reduzir imagem."))),
      outType,
      0.92,
    ),
  );
}

/** Lê um arquivo local e prepara para um espaço da moldura. Nada é enviado para servidor. */
export async function fileToSlotImage(file: File): Promise<SlotImage> {
  let src = URL.createObjectURL(file);
  let img = await loadHtmlImage(src);

  if (Math.max(img.naturalWidth, img.naturalHeight) > MAX_SIDE) {
    const blob = await downscale(img, file.type);
    URL.revokeObjectURL(src);
    src = URL.createObjectURL(blob);
    img = await loadHtmlImage(src);
  }

  return {
    src,
    naturalWidth: img.naturalWidth,
    naturalHeight: img.naturalHeight,
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  };
}

const cache = new Map<string, HTMLImageElement>();

/** Carrega (com cache) o elemento de imagem usado pelo canvas. */
export function getCachedImage(src: string): Promise<HTMLImageElement> {
  const cached = cache.get(src);
  if (cached) return Promise.resolve(cached);
  return loadHtmlImage(src).then((img) => {
    cache.set(src, img);
    return img;
  });
}
