import { describe, expect, it } from "vitest";
import { coverScale, fitImage, offsetFromPosition } from "./geometry";

const box = { width: 400, height: 300 };
const wide = { width: 1600, height: 900 }; // 16:9, mais larga que o espaço

describe("coverScale", () => {
  it("usa a maior escala para cobrir o espaço inteiro", () => {
    expect(coverScale(wide, box)).toBeCloseTo(300 / 900);
    expect(coverScale({ width: 100, height: 1000 }, box)).toBeCloseTo(4);
  });
});

describe("fitImage", () => {
  it("centraliza a imagem sem deslocamento", () => {
    const fit = fitImage(wide, box, 1, 0, 0);
    expect(fit.height).toBeCloseTo(300);
    expect(fit.width).toBeCloseTo(533.33, 1);
    expect(fit.x).toBeCloseTo((400 - 533.33) / 2, 1);
    expect(fit.y).toBeCloseTo(0);
  });

  it("nunca deixa borda vazia, mesmo com deslocamento exagerado", () => {
    const fit = fitImage(wide, box, 1, 10_000, 10_000);
    expect(fit.x).toBe(0);
    expect(fit.y).toBe(0);
    const fitLeft = fitImage(wide, box, 1, -10_000, 0);
    expect(fitLeft.x + fitLeft.width).toBeCloseTo(box.width);
  });

  it("limita o zoom ao intervalo permitido", () => {
    expect(fitImage(wide, box, 0.1, 0, 0).height).toBeCloseTo(300);
    expect(fitImage(wide, box, 99, 0, 0).height).toBeCloseTo(300 * 5);
  });
});

describe("offsetFromPosition", () => {
  it("converte a posição arrastada em deslocamento e volta", () => {
    const moved = offsetFromPosition(wide, box, 2, -100, -50);
    const again = fitImage(wide, box, 2, moved.offsetX, moved.offsetY);
    expect(again.x).toBeCloseTo(-100);
    expect(again.y).toBeCloseTo(-50);
  });
});
