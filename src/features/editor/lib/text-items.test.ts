import { describe, expect, it } from "vitest";
import { gta6 } from "@/features/templates/data/classic/gta-6";
import { gtaSanAndreas } from "@/features/templates/data/classic/gta-san-andreas";
import { overElements, textUsesArt } from "@/features/templates/render";
import {
  bendCurve,
  createTextState,
  curvePointAt,
  resolveTextDef,
  textStateFromDef,
} from "./text-items";

const grand = gtaSanAndreas.texts.find((t) => t.id === "grand")!;

describe("textos editáveis", () => {
  it("sem mudanças, o texto resolvido é igual ao da moldura (mesma aparência)", () => {
    for (const def of gtaSanAndreas.texts) {
      const resolved = resolveTextDef(gtaSanAndreas, textStateFromDef(def));
      expect(resolved).toEqual({ ...def, scaleX: def.scaleX, art: def.art, curve: def.curve });
    }
  });

  it("mover leva junto a arte do logo", () => {
    const state = {
      ...textStateFromDef(grand),
      x: grand.x + grand.width / 2 + 40,
      y: grand.y - 25,
    };
    const resolved = resolveTextDef(gtaSanAndreas, state);
    expect(resolved.x).toBe(grand.x + 40);
    expect(resolved.y).toBe(grand.y - 25);
    expect(resolved.art).toMatchObject({ x: grand.art!.x + 40, y: grand.art!.y - 25 });
    expect(textUsesArt(resolved, state.content, state.color)).toBe(true);
  });

  it("trocar a fonte troca a arte pela fonte escolhida", () => {
    const resolved = resolveTextDef(gtaSanAndreas, { ...textStateFromDef(grand), font: "anton" });
    expect(resolved.font).toBe("anton");
    expect(resolved.art).toBeUndefined();
    expect(resolved.scaleX).toBeUndefined();
    // Mantém o resto do estilo da capa (contorno).
    expect(resolved.stroke).toEqual(grand.stroke);
  });

  it("mudar o contorno troca a arte pelo texto com o contorno escolhido", () => {
    const state = { ...textStateFromDef(grand), strokeColor: "#ff0000" };
    const resolved = resolveTextDef(gtaSanAndreas, state);
    expect(resolved.art).toBeUndefined();
    expect(resolved.stroke).toEqual({ color: "#ff0000", width: grand.stroke!.width });
    // Espessura zero: sem contorno.
    const none = resolveTextDef(gtaSanAndreas, { ...state, strokeWidth: 0 });
    expect(none.stroke).toBeUndefined();
  });

  it("o subtítulo do San Andreas começa com o arco da arte", () => {
    const subtitle = gtaSanAndreas.texts.find((t) => t.id === "subtitle")!;
    expect(textStateFromDef(subtitle).curve).toBe(subtitle.bend);
    expect(subtitle.bend).toBeGreaterThan(0);
  });

  it("texto novo fica no centro da moldura", () => {
    const state = createTextState(gta6, []);
    const resolved = resolveTextDef(gta6, state);
    expect(resolved.x + resolved.width / 2).toBe(gta6.canvas.width / 2);
    expect(resolved.art).toBeUndefined();
  });

  it("desenha os textos na ordem da lista, depois das decorações de trás", () => {
    const texts = gta6.texts.map((d) => resolveTextDef(gta6, textStateFromDef(d))).reverse();
    const order = overElements(gta6, texts).map((el) => `${el.kind}:${el.def.id}`);
    expect(order).toEqual(["decoration:vi", ...texts.map((t) => `text:${t.id}`)]);
  });
});

describe("curvatura", () => {
  it("reto quando a curvatura é zero", () => {
    expect(bendCurve(500, 300, 400, 0)).toEqual([300, 300, 500, 300, 700, 300]);
  });

  it("positiva faz arco para cima e negativa para baixo, centrado na linha", () => {
    const up = bendCurve(500, 300, 400, 100);
    const mid = curvePointAt(up, 0.5);
    // Flecha máxima: 30% da largura, metade acima e metade abaixo da linha.
    expect(mid.y).toBeCloseTo(300 - 60);
    expect(up[1]).toBeCloseTo(300 + 60);
    expect(mid.angle).toBeCloseTo(0);

    const down = bendCurve(500, 300, 400, -100);
    expect(curvePointAt(down, 0.5).y).toBeCloseTo(300 + 60);
    expect(curvePointAt(down, 0).y).toBeCloseTo(300 - 60);
  });
});
