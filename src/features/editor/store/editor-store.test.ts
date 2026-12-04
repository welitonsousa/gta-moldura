import { describe, expect, it } from "vitest";
import { gta5Minimalista as gta5 } from "@/features/templates/data/minimalist/gta-5-minimalista";
import { createEditorStore } from "./editor-store";
import type { SlotImage } from "./types";

const text = (store: ReturnType<typeof createEditorStore>, id: string) =>
  store.getState().doc.texts.find((t) => t.id === id);

const image = (src: string): SlotImage => ({
  src,
  naturalWidth: 800,
  naturalHeight: 600,
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
});

describe("editor store", () => {
  it("começa com os textos padrão da moldura", () => {
    const store = createEditorStore(gta5);
    const { texts } = store.getState().doc;
    expect(texts.map((t) => t.id)).toEqual(gta5.texts.map((t) => t.id));
    const def = gta5.texts.find((t) => t.id === "subtitle")!;
    expect(text(store, "subtitle")).toEqual({
      id: "subtitle",
      templateId: "subtitle",
      label: def.label,
      content: "V",
      visible: true,
      color: "#5fbf3f",
      fontSize: 220,
      font: def.font,
      x: def.x + def.width / 2,
      y: def.y,
      curve: 0,
      strokeColor: def.stroke?.color ?? "#000000",
      strokeWidth: def.stroke?.width ?? 0,
    });
  });

  it("liga o estilo desenho numa foto ou em todas, com desfazer", () => {
    const store = createEditorStore(gta5);
    const [a, b] = gta5.slots.map((s) => s.id);
    store.getState().setSlotImage(a, image("a"));
    store.getState().setSlotImage(b, image("b"));

    store.getState().setCartoon(a, true);
    expect(store.getState().doc.slots[a]?.cartoon).toBe(true);
    expect(store.getState().doc.slots[b]?.cartoon).toBeFalsy();

    store.getState().setCartoon(null, true);
    expect(store.getState().doc.slots[b]?.cartoon).toBe(true);
    store.getState().undo();
    expect(store.getState().doc.slots[b]?.cartoon).toBeFalsy();
    expect(store.getState().doc.slots[a]?.cartoon).toBe(true);
  });

  it("desfaz e refaz a colocação de uma foto", () => {
    const store = createEditorStore(gta5);
    store.getState().setSlotImage("slot-1", image("a"));
    expect(store.getState().doc.slots["slot-1"]?.src).toBe("a");

    store.getState().undo();
    expect(store.getState().doc.slots["slot-1"]).toBeUndefined();

    store.getState().redo();
    expect(store.getState().doc.slots["slot-1"]?.src).toBe("a");
  });

  it("agrupa uma edição contínua em um único passo de desfazer", () => {
    const store = createEditorStore(gta5);
    const { checkpoint, updateText } = store.getState();
    checkpoint();
    for (const content of ["M", "Me", "Meu"]) {
      updateText("title", { content }, { record: false });
    }
    expect(text(store, "title")?.content).toBe("Meu");

    store.getState().undo();
    expect(text(store, "title")?.content).toBe("Grand Theft Auto");
    expect(store.getState().past).toHaveLength(0);
  });

  it("uma nova edição apaga o que podia ser refeito", () => {
    const store = createEditorStore(gta5);
    store.getState().setSlotImage("slot-1", image("a"));
    store.getState().undo();
    store.getState().setSlotImage("slot-2", image("b"));
    expect(store.getState().future).toHaveLength(0);
  });

  it("embaralha mantendo as mesmas fotos nos espaços preenchidos", () => {
    const store = createEditorStore(gta5);
    ["a", "b", "c"].forEach((src, i) => store.getState().setSlotImage(`slot-${i + 1}`, image(src)));
    store.getState().shuffleImages();
    const srcs = ["slot-1", "slot-2", "slot-3"].map((id) => store.getState().doc.slots[id]?.src);
    expect(srcs.sort()).toEqual(["a", "b", "c"]);
    expect(store.getState().doc.slots["slot-4"]).toBeUndefined();
  });

  it("remove o filtro de cor de todas as fotos de uma vez", () => {
    const store = createEditorStore(gta5);
    store.getState().setSlotImage("slot-1", image("a"));
    store.getState().setSlotImage("slot-2", image("b"));
    store.getState().setAllSlotFiltersOff();
    expect(store.getState().doc.slots["slot-1"]?.filterOff).toBe(true);
    expect(store.getState().doc.slots["slot-2"]?.filterOff).toBe(true);
    store.getState().undo();
    expect(store.getState().doc.slots["slot-1"]?.filterOff).toBeFalsy();
  });

  it("restaura os textos padrão", () => {
    const store = createEditorStore(gta5);
    store.getState().updateText("title", { content: "Outro", visible: false, font: "pacifico" });
    store.getState().addText();
    store.getState().removeText("subtitle");
    store.getState().resetTexts();
    expect(store.getState().doc.texts.map((t) => t.id)).toEqual(gta5.texts.map((t) => t.id));
    expect(text(store, "title")).toMatchObject({
      content: "Grand Theft Auto",
      visible: true,
      font: gta5.texts.find((t) => t.id === "title")!.font,
    });
  });

  it("adiciona, edita, reordena e remove textos, com desfazer", () => {
    const store = createEditorStore(gta5);
    const count = gta5.texts.length;
    const id = store.getState().addText();
    expect(store.getState().doc.texts).toHaveLength(count + 1);
    expect(text(store, id)).toMatchObject({ label: "Texto 1", visible: true });
    expect(text(store, id)?.templateId).toBeUndefined();
    // O próximo texto ganha outro id e outro nome.
    const id2 = store.getState().addText();
    expect(id2).not.toBe(id);
    expect(text(store, id2)?.label).toBe("Texto 2");

    store.getState().updateText(id, { font: "pacifico", x: 100, y: 200, fontSize: 50 });
    expect(text(store, id)).toMatchObject({ font: "pacifico", x: 100, y: 200, fontSize: 50 });

    store.getState().moveText(id2, -1);
    expect(store.getState().doc.texts.at(-1)?.id).toBe(id);
    // Já está no fim: nada muda.
    store.getState().moveText(id, 1);
    expect(store.getState().doc.texts.at(-1)?.id).toBe(id);

    store.getState().removeText(id);
    expect(text(store, id)).toBeUndefined();
    store.getState().undo();
    expect(text(store, id)?.font).toBe("pacifico");
  });

  it("liga e desliga os filtros de cor, no geral e por foto, com desfazer", () => {
    const store = createEditorStore(gta5);
    expect(store.getState().doc.filtersEnabled).toBe(true);
    store.getState().setFiltersEnabled(false);
    expect(store.getState().doc.filtersEnabled).toBe(false);
    store.getState().undo();
    expect(store.getState().doc.filtersEnabled).toBe(true);

    store.getState().setSlotImage("slot-1", image("a"));
    store.getState().setSlotFilterOff("slot-1", true);
    expect(store.getState().doc.slots["slot-1"]?.filterOff).toBe(true);
    // Sem foto no quadro, não há o que desligar.
    store.getState().setSlotFilterOff("slot-2", true);
    expect(store.getState().doc.slots["slot-2"]).toBeUndefined();
  });
});
