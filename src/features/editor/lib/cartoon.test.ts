import { describe, expect, it } from "vitest";
import { cartoonize, softQuantize } from "./cartoon";

/** Imagem RGBA preenchida por `color(x, y)`. */
function image(width: number, height: number, color: (x: number, y: number) => number[]) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      data.set([...color(x, y), 255], (y * width + x) * 4);
    }
  }
  return { data, width, height };
}

const at = (px: { data: Uint8ClampedArray; width: number }, x: number, y: number) => [
  ...px.data.slice((y * px.width + x) * 4, (y * px.width + x) * 4 + 4),
];

describe("efeito desenho", () => {
  it("arredonda a luz em faixas chapadas", () => {
    expect(softQuantize(0, 5)).toBe(0);
    expect(softQuantize(1, 5)).toBe(1);
    // Dentro de uma faixa, valores próximos viram o mesmo tom.
    expect(softQuantize(0.26, 5)).toBe(softQuantize(0.3, 5));
    expect(softQuantize(0.26, 5)).toBeCloseTo(0.25);
  });

  it("alisa ruído: uma superfície granulada vira cor chapada", () => {
    const noisy = image(80, 80, (x, y) => {
      const n = ((x * 7 + y * 13) % 5) * 6 - 12;
      return [170 + n, 120 + n, 90 + n];
    });
    cartoonize(noisy);
    const values = new Set<number>();
    for (let y = 20; y < 60; y += 5)
      for (let x = 20; x < 60; x += 5) values.add(at(noisy, x, y)[0]);
    expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(3);
    // Mantém a imagem opaca.
    expect(at(noisy, 40, 40)[3]).toBe(255);
  });

  it("desenha um traço escuro na borda entre claro e escuro", () => {
    // Três áreas (preto, cinza, claro): a borda testada é a do cinza com o claro.
    const px = image(120, 60, (x) =>
      x < 30 ? [20, 20, 20] : x < 75 ? [120, 120, 120] : [230, 230, 230],
    );
    cartoonize(px);
    const lum = (c: number[]) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
    // Lado escuro da borda fica mais escuro que o resto da área escura.
    expect(lum(at(px, 73, 30))).toBeLessThan(lum(at(px, 52, 30)) - 30);
    // Longe da borda, o lado claro continua claro.
    expect(lum(at(px, 100, 30))).toBeGreaterThan(200);
  });
});
