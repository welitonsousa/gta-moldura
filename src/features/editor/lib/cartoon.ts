/**
 * Efeito "desenho", no estilo das ilustrações das capas do GTA San Andreas:
 * 1. Tinta lisa: filtro guiado, que alisa a pele e o fundo mas mantém as bordas.
 * 2. Cores de ilustração: mais contraste e saturação, tom quente e luz em faixas (cel shading).
 * 3. Traço de tinta: diferença de gaussianas na luminosidade, desenhada como linha escura.
 *
 * Funciona em pixels RGBA puros (sem DOM), para rodar num Web Worker e nos testes.
 */

export interface Pixels {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

/** Mensagem enviada ao Web Worker (`cartoon.worker.ts`). */
export interface CartoonRequest extends Pixels {
  id: number;
}

/** Lado máximo da imagem processada: suficiente para qualquer quadro da moldura em 1080px. */
export const CARTOON_MAX_SIDE = 1200;

export interface CartoonOptions {
  /** Raio do alisamento, em pixels de uma imagem de 1000px (cresce com a imagem). */
  brush: number;
  /** Quanto o alisamento ignora detalhes (maior = mais liso, menos textura). */
  smooth: number;
  /** Número de faixas de luz (cel shading). */
  levels: number;
  saturation: number;
  contrast: number;
  /** Força do traço de tinta (0 a 1). */
  ink: number;
}

export const DEFAULT_CARTOON: CartoonOptions = {
  brush: 4,
  smooth: 0.005,
  levels: 7,
  saturation: 1.15,
  contrast: 1.05,
  ink: 0.9,
};

/** Cor da tinta: marrom bem escuro, como o nanquim das ilustrações. */
const INK: [number, number, number] = [0.09, 0.06, 0.05];
/** Tom das sombras profundas: marrom arroxeado. */
const SHADOW: [number, number, number] = [0.22, 0.13, 0.12];

/** Desfoque de caixa centrado (raio `r`), nas duas direções. Bordas repetem o último pixel. */
function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  if (r < 1) return src.slice();
  const inv = 1 / (2 * r + 1);
  const tmp = new Float32Array(w * h);
  // Índices já limitados à borda: evita testar os limites dentro do laço.
  const xs = new Int32Array(w + 2 * r + 2);
  for (let i = 0; i < xs.length; i++) xs[i] = Math.min(w - 1, Math.max(0, i - r - 1));
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let i = 1; i <= 2 * r + 1; i++) sum += src[row + xs[i]];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum * inv;
      sum += src[row + xs[x + 2 * r + 2]] - src[row + xs[x + 1]];
    }
  }
  // Vertical: soma corrida por coluna, percorrendo linha a linha (melhor para o cache).
  const out = new Float32Array(w * h);
  const sums = new Float32Array(w);
  const rowAt = (y: number) => Math.min(h - 1, Math.max(0, y)) * w;
  for (let i = -r; i <= r; i++) {
    const row = rowAt(i);
    for (let x = 0; x < w; x++) sums[x] += tmp[row + x];
  }
  for (let y = 0; y < h; y++) {
    const row = y * w;
    const add = rowAt(y + r + 1);
    const sub = rowAt(y - r);
    for (let x = 0; x < w; x++) {
      out[row + x] = sums[x] * inv;
      sums[x] += tmp[add + x] - tmp[sub + x];
    }
  }
  return out;
}

/**
 * Desfoque gaussiano com núcleo de verdade (separável). Os traços dependem da diferença
 * entre duas gaussianas próximas, então aproximações com caixas (que arredondam o raio)
 * não servem aqui.
 */
function gaussian(src: Float32Array, w: number, h: number, sigma: number): Float32Array {
  const r = Math.max(1, Math.ceil(sigma * 3));
  const kernel = new Float32Array(2 * r + 1);
  let total = 0;
  for (let i = -r; i <= r; i++) total += kernel[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma));
  for (let i = 0; i < kernel.length; i++) kernel[i] /= total;

  const tmp = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let k = -r; k <= r; k++) {
        const xx = x + k < 0 ? 0 : x + k >= w ? w - 1 : x + k;
        sum += src[row + xx] * kernel[k + r];
      }
      tmp[row + x] = sum;
    }
  }
  const out = new Float32Array(w * h);
  for (let k = -r; k <= r; k++) {
    const weight = kernel[k + r];
    for (let y = 0; y < h; y++) {
      const yy = y + k < 0 ? 0 : y + k >= h ? h - 1 : y + k;
      const from = yy * w;
      const to = y * w;
      for (let x = 0; x < w; x++) out[to + x] += tmp[from + x] * weight;
    }
  }
  return out;
}

const luma = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

/**
 * Filtro guiado (He et al.), usando a luminosidade como guia: alisa as superfícies
 * (pele, céu, roupa) como tinta lisa e mantém as bordas. Só usa médias de caixa, então
 * o custo não depende do raio.
 */
function guidedSmooth(
  channels: Float32Array[],
  w: number,
  h: number,
  radius: number,
  eps: number,
): Float32Array[] {
  const n = w * h;
  const [r, g, b] = channels;
  const guide = new Float32Array(n);
  const guide2 = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = luma(r[i], g[i], b[i]);
    guide[i] = v;
    guide2[i] = v * v;
  }
  const meanI = boxBlur(guide, w, h, radius);
  const varI = boxBlur(guide2, w, h, radius);
  for (let i = 0; i < n; i++) varI[i] -= meanI[i] * meanI[i];

  return channels.map((p) => {
    const ip = new Float32Array(n);
    for (let i = 0; i < n; i++) ip[i] = guide[i] * p[i];
    const meanP = boxBlur(p, w, h, radius);
    const corr = boxBlur(ip, w, h, radius);
    // q = a·I + b, com a e b ajustados em cada janela; `eps` controla o quanto alisa.
    const a = ip;
    const bb = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      a[i] = (corr[i] - meanI[i] * meanP[i]) / (varI[i] + eps);
      bb[i] = meanP[i] - a[i] * meanI[i];
    }
    const meanA = boxBlur(a, w, h, radius);
    const meanB = boxBlur(bb, w, h, radius);
    const out = meanP;
    for (let i = 0; i < n; i++) out[i] = meanA[i] * guide[i] + meanB[i];
    return out;
  });
}

/** Valores que deixam `cut` (fração) dos pixels abaixo e acima. */
function percentiles(c: Float32Array, cut: number): [number, number] {
  const hist = new Uint32Array(256);
  for (let i = 0; i < c.length; i++) hist[Math.min(255, Math.max(0, Math.round(c[i] * 255)))]++;
  const limit = c.length * cut;
  let lo = 0;
  for (let acc = 0; lo < 255 && acc + hist[lo] <= limit; lo++) acc += hist[lo];
  let hi = 255;
  for (let acc = 0; hi > 0 && acc + hist[hi] <= limit; hi--) acc += hist[hi];
  return [lo / 255, hi / 255];
}

/**
 * "Cor automática": estica cada canal para ir do preto ao branco (ignorando 0,2% de cada
 * ponta). Fotos lavadas ganham sombras fortes e tons azulados ou esverdeados são
 * corrigidos, antes do tom quente da ilustração.
 */
function autoColor(channels: Float32Array[]): void {
  for (const c of channels) {
    const [lo, hi] = percentiles(c, 0.002);
    // Canal quase liso: esticar só aumentaria o ruído.
    if (hi - lo < 0.15) continue;
    const k = 1 / (hi - lo);
    for (let i = 0; i < c.length; i++) c[i] = (c[i] - lo) * k;
  }
}

/** Arredonda `v` (0 a 1) para `levels` faixas, com uma transição curta entre elas. */
export function softQuantize(v: number, levels: number): number {
  if (levels < 2) return v;
  const steps = levels - 1;
  const scaled = v * steps;
  const base = Math.floor(scaled);
  const frac = scaled - base;
  // Só os 30% do meio de cada faixa fazem a transição: o resto fica chapado.
  const t = Math.min(1, Math.max(0, (frac - 0.35) / 0.3));
  const smooth = t * t * (3 - 2 * t);
  return Math.min(1, (base + smooth) / steps);
}

/** Aplica o efeito desenho em pixels RGBA (no lugar). */
export function cartoonize(pixels: Pixels, options: CartoonOptions = DEFAULT_CARTOON): void {
  const { data, width: w, height: h } = pixels;
  const n = w * h;
  if (n === 0) return;
  // Os raios são pensados para uma imagem de 1000px e acompanham o tamanho real.
  const scale = Math.max(w, h) / 1000;

  const r = new Float32Array(n);
  const g = new Float32Array(n);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    r[i] = data[i * 4] / 255;
    g[i] = data[i * 4 + 1] / 255;
    b[i] = data[i * 4 + 2] / 255;
  }

  autoColor([r, g, b]);

  // 1. Tinta lisa: duas passadas do filtro guiado (a segunda guiada pela primeira).
  const radius = Math.max(2, Math.round(options.brush * scale));
  let [sr, sg, sb] = guidedSmooth([r, g, b], w, h, radius, options.smooth);
  [sr, sg, sb] = guidedSmooth([sr, sg, sb], w, h, radius, options.smooth);

  // 3. Traço: onde o pixel é mais escuro que a vizinhança (lado escuro das bordas).
  const lum = new Float32Array(n);
  for (let i = 0; i < n; i++) lum[i] = luma(sr[i], sg[i], sb[i]);
  const sigma = Math.max(0.8, 1.1 * scale);
  const fine = gaussian(lum, w, h, sigma);
  const wide = gaussian(lum, w, h, sigma * 1.6);

  for (let i = 0; i < n; i++) {
    let cr = sr[i];
    let cg = sg[i];
    let cb = sb[i];

    // 2. Cores: contraste, saturação e tom quente do pôr do sol de Los Santos.
    cr = (cr - 0.5) * options.contrast + 0.5;
    cg = (cg - 0.5) * options.contrast + 0.5;
    cb = (cb - 0.5) * options.contrast + 0.5;
    const l = luma(cr, cg, cb);
    cr = l + (cr - l) * options.saturation;
    cg = l + (cg - l) * options.saturation;
    cb = l + (cb - l) * options.saturation;
    cr *= 1.03;
    cb *= 0.97;
    // Sombras puxadas para marrom (não azul nem preto puro), como nas ilustrações.
    const dark = Math.max(0, 1 - luma(cr, cg, cb) / 0.35);
    cr += (SHADOW[0] - cr) * dark * 0.35;
    cg += (SHADOW[1] - cg) * dark * 0.35;
    cb += (SHADOW[2] - cb) * dark * 0.35;

    // Luz em faixas, mantendo a cor: só a intensidade é arredondada.
    const l1 = Math.min(1, Math.max(0, luma(cr, cg, cb)));
    if (l1 > 0.004) {
      const k = softQuantize(l1, options.levels) / l1;
      cr *= k;
      cg *= k;
      cb *= k;
    }

    const edge = wide[i] - fine[i];
    const t = Math.min(1, Math.max(0, (edge - 0.006) / 0.025));
    const line = t * t * (3 - 2 * t) * options.ink;
    // A tinta só escurece: um preto que já existe continua preto.
    cr = Math.min(cr, cr + (INK[0] - cr) * line);
    cg = Math.min(cg, cg + (INK[1] - cg) * line);
    cb = Math.min(cb, cb + (INK[2] - cb) * line);

    data[i * 4] = cr * 255;
    data[i * 4 + 1] = cg * 255;
    data[i * 4 + 2] = cb * 255;
  }
}
