import { describe, expect, it } from "vitest";
import { applyTritone, hexToRgb, tritoneLut } from "./filters";

const filter = {
  type: "tritone" as const,
  shadow: "#000000",
  mid: "#ff0000",
  highlight: "#ffffff",
};

describe("filtros de cor", () => {
  it("converte hex em RGB", () => {
    expect(hexToRgb("#ff8000")).toEqual([255, 128, 0]);
    expect(hexToRgb("#0f0")).toEqual([0, 255, 0]);
  });

  it("mapeia escuro para sombra, médio para meio-tom e claro para luz", () => {
    const lut = tritoneLut(filter);
    expect([...lut.slice(0, 3)]).toEqual([0, 0, 0]);
    // Cinza médio vira (quase) o meio-tom vermelho.
    const [r, g, b] = lut.slice(128 * 3, 128 * 3 + 3);
    expect(r).toBeGreaterThan(250);
    expect(g).toBeLessThan(10);
    expect(b).toBeLessThan(10);
    expect([...lut.slice(255 * 3, 255 * 3 + 3)]).toEqual([255, 255, 255]);
  });

  it("com níveis, deixa só as cores dos degraus (visual chapado)", () => {
    const lut = tritoneLut({ ...filter, levels: 3 });
    const colors = new Set<string>();
    for (let i = 0; i < 256; i++) colors.add(lut.slice(i * 3, i * 3 + 3).join(","));
    expect(colors).toEqual(new Set(["0,0,0", "255,0,0", "255,255,255"]));
  });

  it("aplica nos pixels mantendo a transparência", () => {
    const pixels = new Uint8ClampedArray([255, 255, 255, 120, 0, 0, 0, 255]);
    applyTritone(pixels, filter);
    expect([...pixels]).toEqual([255, 255, 255, 120, 0, 0, 0, 255]);
  });
});
