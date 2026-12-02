/**
 * Gera a arte fixa do logo das capas clássicas a partir das fontes licenciadas.
 *
 *   npm run logo-art
 *
 * As fontes ficam em fonts-licenciadas/ (fora do git e fora do site). Este script só as
 * usa para desenhar o logo como imagem; os arquivos de fonte nunca são publicados.
 * Isso segue a licença Desktop da Typodermic (Pricedown), que permite letreiro fixo em
 * imagens, mas não o uso da fonte como webfont.
 *
 * Saída:
 *   public/frames/classic/<slug>/<peça>.png
 *   src/features/templates/data/classic/logo-art.json   (posição de cada peça)
 *
 * Requer o Google Chrome instalado (usa o playwright-core com channel "chrome").
 */
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { covers } from "./spec.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const FONT_DIR = path.join(ROOT, "fonts-licenciadas");
const FONTS = { pricedown: "pricedown.otf", beckett: "beckett.ttf" };
const OUT_DIR = path.join(ROOT, "public/frames/classic");
const ASSETS = path.join(ROOT, "scripts/logo-art/assets");
const MANIFEST = path.join(ROOT, "src/features/templates/data/classic/logo-art.json");
/** Resolução da arte em relação ao canvas (2 = nítida mesmo ampliada). */
const SCALE = 2;

const fontData = {};
for (const [key, file] of Object.entries(FONTS)) {
  const p = path.join(FONT_DIR, file);
  if (!fs.existsSync(p)) {
    console.error(`Fonte não encontrada: ${p}\nVeja a seção "Fontes do logo" no README.`);
    process.exit(1);
  }
  fontData[key] = fs.readFileSync(p).toString("base64");
}

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.setContent("<body></body>");
await page.evaluate(async (fontData) => {
  for (const [key, b64] of Object.entries(fontData)) {
    const face = new FontFace(`lic-${key}`, `url(data:font/otf;base64,${b64})`);
    await face.load();
    document.fonts.add(face);
  }
}, fontData);

const manifest = {};
for (const cover of covers) {
  const dir = path.join(OUT_DIR, cover.slug);
  fs.mkdirSync(dir, { recursive: true });
  manifest[cover.slug] = {};

  for (const specItem of cover.items) {
    const item =
      specItem.kind === "image"
        ? {
            ...specItem,
            src: `data:image/png;base64,${fs.readFileSync(path.join(ASSETS, specItem.asset)).toString("base64")}`,
          }
        : specItem;
    const result = await page.evaluate(
      async ({ item, SCALE }) => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        if (item.kind === "text") {
          const family = `lic-${item.font}`;
          ctx.font = `100px ${family}`;
          const m = ctx.measureText(item.text);
          const inkW1 = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 100;
          const asc1 = m.actualBoundingBoxAscent / 100;
          const desc1 = m.actualBoundingBoxDescent / 100;
          const { left, right, bottom } = item.box;
          let { top } = item.box;
          let size;
          let scaleX;
          if (bottom !== undefined && item.scaleX === undefined) {
            size = (bottom - top) / asc1;
            scaleX = (right - left) / (inkW1 * size);
          } else {
            scaleX = item.scaleX ?? 1;
            size = (right - left) / (inkW1 * scaleX);
            if (bottom !== undefined) top = bottom - asc1 * size;
          }
          const outline = Math.max(0, ...item.strokes.map((s) => s.width));
          const inkH = item.clipBelowBaselineFrom === 0 ? asc1 * size : (asc1 + desc1) * size;
          const pad = outline + 6;
          const x = left - pad;
          const y = top - pad;
          const w = right - left + pad * 2;
          const h = inkH + pad * 2;
          canvas.width = Math.ceil(w * SCALE);
          canvas.height = Math.ceil(h * SCALE);
          ctx.scale(SCALE, SCALE);
          if (item.rotation) {
            ctx.translate(w / 2, h / 2);
            ctx.rotate((item.rotation * Math.PI) / 180);
            ctx.translate(-w / 2, -h / 2);
          }
          ctx.font = `${size}px ${family}`;
          ctx.textBaseline = "alphabetic";
          ctx.lineJoin = "round";
          ctx.lineCap = "round";
          // Estica só as letras na horizontal; o contorno é desenhado com a espessura certa
          // porque o traço é aplicado depois de voltar a escala ao normal.
          const tx = pad + (m.actualBoundingBoxLeft / 100) * size * scaleX;
          const ty = pad + asc1 * size;
          const glyphPath = () => {
            ctx.save();
            ctx.translate(tx, ty);
            ctx.scale(scaleX, 1);
          };
          const clipFrom = item.clipBelowBaselineFrom;
          if (clipFrom !== undefined) {
            // Corta o que desce abaixo da base a partir da letra `clipFrom` e fecha o
            // contorno com uma faixa reta sob essas letras.
            const xFrom = tx + ctx.measureText(item.text.slice(0, clipFrom)).width * scaleX;
            const xStart = clipFrom === 0 ? pad - outline : xFrom;
            ctx.save();
            ctx.fillStyle = item.strokes[0]?.color ?? "#000";
            ctx.beginPath();
            ctx.roundRect(xStart, ty - outline, w - pad + outline - xStart, outline * 2, outline);
            ctx.fill();
            ctx.restore();
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, w, ty);
            if (clipFrom > 0) ctx.rect(0, ty, xFrom, h);
            ctx.clip();
          }
          for (const s of item.strokes) {
            glyphPath();
            ctx.strokeStyle = s.color;
            ctx.lineWidth = (s.width * 2) / scaleX;
            ctx.strokeText(item.text, 0, 0);
            ctx.restore();
          }
          glyphPath();
          ctx.fillStyle = item.fill;
          ctx.fillText(item.text, 0, 0);
          ctx.restore();
          if (clipFrom !== undefined) ctx.restore();
          return {
            dataUrl: canvas.toDataURL("image/png"),
            box: { x, y, width: w, height: h },
            info: {
              size: +size.toFixed(1),
              scaleX: +scaleX.toFixed(3),
              baseline: +(top + asc1 * size).toFixed(1),
              inkBottom: +(top + inkH).toFixed(1),
            },
            text: {
              inkLeft: left,
              inkRight: right,
              inkTop: top,
              baseline: top + asc1 * size,
              scaleX,
            },
          };
        }

        if (item.kind === "arc-text") {
          const family = `lic-${item.font}`;
          const [x0, y0, cx1, cy1, x2, y2] = item.baseline;
          const at = (t) => ({
            x: (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx1 + t ** 2 * x2,
            y: (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy1 + t ** 2 * y2,
          });
          // Tabela de comprimento de arco para posicionar as letras pela distância.
          const N = 400;
          const lens = [0];
          for (let i = 1; i <= N; i++) {
            const a = at((i - 1) / N),
              b = at(i / N);
            lens.push(lens[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
          }
          const total = lens[N];
          const tAt = (d) => {
            let i = lens.findIndex((l) => l >= d);
            if (i <= 0) return 0;
            return (i - 1 + (d - lens[i - 1]) / (lens[i] - lens[i - 1])) / N;
          };
          ctx.font = `100px ${family}`;
          const asc1 = ctx.measureText(item.text).actualBoundingBoxAscent / 100;
          const size = item.capHeight / asc1;
          ctx.font = `${size}px ${family}`;
          const advances = [...item.text].map((ch) => ctx.measureText(ch).width);
          const naturalWidth = advances.reduce((a, b) => a + b, 0);
          // Comprime/estica na horizontal para o texto ocupar exatamente o arco.
          const scaleX = total / naturalWidth;
          const outline = Math.max(0, ...item.strokes.map((s) => s.width));
          const pad = outline + size * 0.35;
          const ys = [y0, cy1, y2];
          const box = {
            x: Math.min(x0, x2) - pad,
            y: Math.min(...ys) - item.capHeight - pad,
            width: Math.abs(x2 - x0) + pad * 2,
            height: Math.max(...ys) - Math.min(...ys) + item.capHeight + pad * 2,
          };
          canvas.width = Math.ceil(box.width * SCALE);
          canvas.height = Math.ceil(box.height * SCALE);
          ctx.scale(SCALE, SCALE);
          ctx.translate(-box.x, -box.y);
          ctx.font = `${size}px ${family}`;
          ctx.textBaseline = "alphabetic";
          ctx.textAlign = "center";
          ctx.lineJoin = "round";
          // Cada letra no seu ponto do arco, girada pela tangente.
          const glyphs = [];
          let d = 0;
          [...item.text].forEach((ch, i) => {
            const w = advances[i] * scaleX;
            const t = tAt(d + w / 2);
            const p = at(t);
            const dx = 2 * (1 - t) * (cx1 - x0) + 2 * t * (x2 - cx1);
            const dy = 2 * (1 - t) * (cy1 - y0) + 2 * t * (y2 - cy1);
            glyphs.push({ ch, x: p.x, y: p.y, angle: Math.atan2(dy, dx) });
            d += w;
          });
          const drawAll = (paint) => {
            for (const g of glyphs) {
              ctx.save();
              ctx.translate(g.x, g.y);
              ctx.rotate(g.angle);
              ctx.scale(scaleX, 1);
              paint(g.ch);
              ctx.restore();
            }
          };
          // Primeiro todos os contornos, depois os preenchimentos (para as letras vizinhas
          // não cobrirem o contorno umas das outras).
          for (const s of item.strokes) {
            ctx.strokeStyle = s.color;
            ctx.lineWidth = (s.width * 2) / scaleX;
            drawAll((ch) => ctx.strokeText(ch, 0, 0));
          }
          ctx.fillStyle = item.fill;
          drawAll((ch) => ctx.fillText(ch, 0, 0));
          return {
            dataUrl: canvas.toDataURL("image/png"),
            box,
            info: {
              size: +size.toFixed(1),
              scaleX: +scaleX.toFixed(3),
              arcLength: Math.round(total),
            },
            text: {
              inkLeft: x0,
              inkRight: x2,
              inkTop: Math.min(...ys) - item.capHeight,
              baseline: Math.max(...ys),
              scaleX,
            },
          };
        }

        if (item.kind === "shape") {
          const all = item.paths.flatMap((p) => p.points);
          const xs = all.filter((_, i) => i % 2 === 0);
          const ys = all.filter((_, i) => i % 2 === 1);
          const left = Math.min(...xs),
            right = Math.max(...xs);
          const top = Math.min(...ys),
            bottom = Math.max(...ys);
          const pad = Math.max(0, ...item.strokes.map((s) => s.width)) + 6;
          const box = {
            x: left - pad,
            y: top - pad,
            width: right - left + pad * 2,
            height: bottom - top + pad * 2,
          };
          canvas.width = Math.ceil(box.width * SCALE);
          canvas.height = Math.ceil(box.height * SCALE);
          ctx.scale(SCALE, SCALE);
          ctx.translate(-box.x, -box.y);
          ctx.lineJoin = "miter";
          const trace = (pts) => {
            for (let i = 0; i < pts.length; i += 2) {
              if (i === 0) ctx.moveTo(pts[i], pts[i + 1]);
              else ctx.lineTo(pts[i], pts[i + 1]);
            }
            ctx.closePath();
          };
          const shapePath = () => {
            ctx.beginPath();
            for (const p of item.paths) {
              trace(p.points);
              for (const hole of p.holes ?? []) trace(hole);
            }
          };
          for (const s of item.strokes) {
            shapePath();
            ctx.strokeStyle = s.color;
            ctx.lineWidth = s.width * 2;
            ctx.stroke();
          }
          shapePath();
          ctx.fillStyle = item.fill;
          ctx.fill("evenodd");
          return {
            dataUrl: canvas.toDataURL("image/png"),
            box,
            info: { shape: true },
            text: { inkLeft: left, inkRight: right, inkTop: top, baseline: bottom },
          };
        }

        if (item.kind === "image") {
          // Arte pronta (PNG). Se tiver fundo claro, ele é removido por preenchimento a
          // partir das bordas: só some o fundo; o branco interno, cercado de contorno, fica.
          const img = new Image();
          img.src = item.src;
          await img.decode();
          const src = document.createElement("canvas");
          src.width = img.naturalWidth;
          src.height = img.naturalHeight;
          const sctx = src.getContext("2d");
          sctx.drawImage(img, 0, 0);
          const pixels = sctx.getImageData(0, 0, src.width, src.height);
          const d = pixels.data;
          const W = src.width;
          const H = src.height;
          if (item.removeBackground) {
            const isBg = (i) =>
              d[i + 3] > 0 &&
              Math.min(d[i], d[i + 1], d[i + 2]) > 215 &&
              Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 30;
            const seen = new Uint8Array(W * H);
            const stack = [];
            for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
            for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
            while (stack.length) {
              const p = stack.pop();
              if (seen[p]) continue;
              seen[p] = 1;
              if (!isBg(p * 4)) continue;
              d[p * 4 + 3] = 0;
              const x = p % W;
              if (x > 0) stack.push(p - 1);
              if (x < W - 1) stack.push(p + 1);
              if (p >= W) stack.push(p - W);
              if (p < W * (H - 1)) stack.push(p + W);
            }
            // Franja: pixels claros colados no fundo removido são a mistura do branco com a
            // borda preta (antisserrilhado) ou sombra suave da arte. Some com eles em 3 passadas.
            for (let pass = 0; pass < 3; pass++) {
              const clear = [];
              for (let p = 0; p < W * H; p++) {
                const i = p * 4;
                const lo = Math.min(d[i], d[i + 1], d[i + 2]);
                const hi = Math.max(d[i], d[i + 1], d[i + 2]);
                // Cinza neutro claro/médio (sombra ou mistura com o fundo), não o contorno preto.
                if (d[i + 3] === 0 || lo < 100 || hi - lo > 30) continue;
                const x = p % W;
                const touches =
                  (x > 0 && d[i - 4 + 3] === 0) ||
                  (x < W - 1 && d[i + 4 + 3] === 0) ||
                  (p >= W && d[i - W * 4 + 3] === 0) ||
                  (p < W * (H - 1) && d[i + W * 4 + 3] === 0);
                if (touches) clear.push(i + 3);
              }
              for (const a of clear) d[a] = 0;
            }
            sctx.putImageData(pixels, 0, 0);
          }
          // Caixa do desenho (pixels não transparentes), dentro do recorte opcional
          // (`crop` deixa de fora coisas como um "TM" no canto da arte).
          const area = item.crop ?? { x0: 0, y0: 0, x1: W - 1, y1: H - 1 };
          let x0 = W,
            y0 = H,
            x1 = 0,
            y1 = 0;
          for (let y = area.y0; y <= area.y1; y++)
            for (let x = area.x0; x <= area.x1; x++)
              if (d[(y * W + x) * 4 + 3] > 10) {
                if (x < x0) x0 = x;
                if (x > x1) x1 = x;
                if (y < y0) y0 = y;
                if (y > y1) y1 = y;
              }
          // Encaixa pela largura, alinhado ao topo e centralizado na caixa alvo.
          const target = item.box;
          const scale = target.width / (x1 - x0 + 1);
          const drawW = (x1 - x0 + 1) * scale;
          const drawH = (y1 - y0 + 1) * scale;
          const box = { x: target.x, y: target.y, width: drawW, height: drawH };
          canvas.width = Math.ceil(drawW * SCALE);
          canvas.height = Math.ceil(drawH * SCALE);
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(src, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, canvas.width, canvas.height);
          return {
            dataUrl: canvas.toDataURL("image/png"),
            box,
            info: { image: true },
            text: undefined,
          };
        }

        throw new Error(`Tipo desconhecido: ${item.kind}`);
      },
      { item, SCALE },
    );

    const file = `${item.id}.png`;
    fs.writeFileSync(path.join(dir, file), Buffer.from(result.dataUrl.split(",")[1], "base64"));
    const r = (n) => Math.round(n * 10) / 10;
    manifest[cover.slug][item.id] = {
      src: `/frames/classic/${cover.slug}/${file}`,
      x: r(result.box.x),
      y: r(result.box.y),
      width: r(result.box.width),
      height: r(result.box.height),
      // Onde fica a tinta das letras: usado para posicionar o texto substituto quando
      // o usuário edita a palavra (aí a arte fixa dá lugar a texto com fonte gratuita).
      ...(result.text && {
        inkLeft: r(result.text.inkLeft),
        inkRight: r(result.text.inkRight),
        inkTop: r(result.text.inkTop),
        baseline: r(result.text.baseline),
        ...(result.text.scaleX && Math.abs(result.text.scaleX - 1) > 0.05
          ? { scaleX: Math.round(result.text.scaleX * 1000) / 1000 }
          : {}),
      }),
    };
    console.log(cover.slug.padEnd(16), item.id.padEnd(9), JSON.stringify(result.info));
  }
}

fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
await browser.close();
console.log(`\nManifesto: ${path.relative(ROOT, MANIFEST)}`);
