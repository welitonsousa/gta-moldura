import { describe, expect, it } from "vitest";
import { gta5Minimalista as gta5 } from "@/features/templates/data/minimalist/gta-5-minimalista";
import { createEditorStore } from "./editor-store";
import type { SlotImage } from "./types";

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
    expect(store.getState().doc.texts.subtitle).toEqual({
      content: "V",
      visible: true,
      color: "#5fbf3f",
      fontSize: 220,
    });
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
    expect(store.getState().doc.texts.title.content).toBe("Meu");

    store.getState().undo();
    expect(store.getState().doc.texts.title.content).toBe("Grand Theft Auto");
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

  it("restaura os textos padrão", () => {
    const store = createEditorStore(gta5);
    store.getState().updateText("title", { content: "Outro", visible: false });
    store.getState().resetTexts();
    expect(store.getState().doc.texts.title).toMatchObject({
      content: "Grand Theft Auto",
      visible: true,
    });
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
