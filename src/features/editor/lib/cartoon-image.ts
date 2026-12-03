import { CARTOON_MAX_SIDE, cartoonize, type CartoonRequest } from "./cartoon";

type Pending = (data: Uint8ClampedArray | null) => void;

let worker: Worker | null | undefined;
let nextId = 1;
const waiting = new Map<number, Pending>();

/** Worker compartilhado. `null` se o navegador não conseguir criar (aí roda na tela mesmo). */
function getWorker(): Worker | null {
  if (worker !== undefined) return worker;
  try {
    worker = new Worker(new URL("./cartoon.worker.ts", import.meta.url));
    worker.onmessage = (e: MessageEvent<{ id: number; data: Uint8ClampedArray }>) => {
      waiting.get(e.data.id)?.(e.data.data);
      waiting.delete(e.data.id);
    };
    worker.onerror = () => {
      // Worker quebrado: quem estava esperando processa sem ele.
      worker?.terminate();
      worker = null;
      waiting.forEach((resolve) => resolve(null));
      waiting.clear();
    };
  } catch {
    worker = null;
  }
  return worker;
}

function processPixels(pixels: ImageData): Promise<void> {
  const w = getWorker();
  if (!w) {
    cartoonize(pixels);
    return Promise.resolve();
  }
  // Cópia para transferir: se o worker falhar, `pixels` continua intacto.
  const data = pixels.data.slice();
  return new Promise((resolve) => {
    const id = nextId++;
    waiting.set(id, (result) => {
      if (result) pixels.data.set(result);
      else cartoonize(pixels);
      resolve();
    });
    const request: CartoonRequest = { id, data, width: pixels.width, height: pixels.height };
    w.postMessage(request, [data.buffer]);
  });
}

const cache = new WeakMap<HTMLImageElement, Promise<HTMLCanvasElement>>();
const inFlight = new Set<Promise<unknown>>();

/**
 * Versão "desenho" da imagem (com cache por imagem). A foto é reduzida para no máximo
 * `CARTOON_MAX_SIDE` px, o suficiente para qualquer quadro da moldura.
 */
export function getCartoonImage(image: HTMLImageElement): Promise<HTMLCanvasElement> {
  const cached = cache.get(image);
  if (cached) return cached;

  const job = (async () => {
    const ratio = Math.min(1, CARTOON_MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("Canvas indisponível.");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    await processPixels(pixels);
    ctx.putImageData(pixels, 0, 0);
    return canvas;
  })();

  cache.set(image, job);
  // Se falhar, não guarda o erro: uma nova tentativa pode funcionar.
  job.catch(() => cache.delete(image));
  inFlight.add(job);
  job.finally(() => inFlight.delete(job)).catch(() => undefined);
  return job;
}

/** Resolve quando nenhuma foto estiver sendo transformada (usado antes de exportar). */
export async function whenCartoonsReady(): Promise<void> {
  while (inFlight.size > 0) await Promise.allSettled([...inFlight]);
}
