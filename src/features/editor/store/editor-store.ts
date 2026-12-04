import { createStore } from "zustand/vanilla";
import { textsInDrawOrder } from "@/features/templates/render";
import type { FrameTemplate } from "@/features/templates/types";
import { createTextState, textStateFromDef } from "../lib/text-items";
import type { EditorDoc, SlotImage, TextState } from "./types";

const HISTORY_LIMIT = 60;

export interface EditorState {
  template: FrameTemplate;
  doc: EditorDoc;
  past: EditorDoc[];
  future: EditorDoc[];
  selectedSlotId: string | null;

  selectSlot: (slotId: string | null) => void;
  /**
   * Salva o estado atual no histórico. Use antes de uma edição contínua
   * (slider, digitação) e depois chame as atualizações com `record: false`.
   */
  checkpoint: () => void;
  setSlotImage: (slotId: string, image: SlotImage) => void;
  updateSlotImage: (
    slotId: string,
    patch: Partial<Pick<SlotImage, "zoom" | "offsetX" | "offsetY">>,
    options?: { record?: boolean },
  ) => void;
  removeSlotImage: (slotId: string) => void;
  /** Distribui as fotos atuais em ordem aleatória entre os espaços preenchidos. */
  shuffleImages: () => void;
  updateText: (
    textId: string,
    patch: Partial<Omit<TextState, "id" | "templateId">>,
    options?: { record?: boolean },
  ) => void;
  /** Adiciona um texto novo no centro da moldura e devolve o id dele. */
  addText: () => string;
  removeText: (textId: string) => void;
  /** Leva o texto para frente (+1) ou para trás (-1) na ordem de desenho. */
  moveText: (textId: string, direction: 1 | -1) => void;
  /** Volta à lista de textos original da moldura. */
  resetTexts: () => void;
  /** Liga ou desliga os filtros de cor da capa para todas as fotos. */
  setFiltersEnabled: (enabled: boolean) => void;
  /** Liga ou desliga o filtro de cor só na foto deste quadro. */
  setSlotFilterOff: (slotId: string, off: boolean) => void;
  /** Desliga o filtro de cor foto a foto, em todas as fotos da moldura. */
  setAllSlotFiltersOff: () => void;
  /** Liga ou desliga o efeito desenho numa foto, ou em todas (`slotId` null). */
  setCartoon: (slotId: string | null, on: boolean) => void;
  /** Tira as fotos de todos os quadros (os textos ficam como estão). */
  clearImages: () => void;
  /** Volta cada texto à posição original: os da capa ao lugar deles, os novos ao centro. */
  resetTextPositions: () => void;
  undo: () => void;
  redo: () => void;
}

export function createInitialDoc(template: FrameTemplate): EditorDoc {
  return {
    slots: {},
    // A lista já sai na ordem de desenho: o último texto fica na frente.
    texts: textsInDrawOrder(template).map(textStateFromDef),
    filtersEnabled: true,
  };
}

export function createEditorStore(template: FrameTemplate, initialDoc?: EditorDoc) {
  return createStore<EditorState>()((set, get) => {
    /** Aplica uma mudança no documento, opcionalmente registrando no histórico. */
    const commit = (next: EditorDoc, record = true) => {
      const { doc, past } = get();
      set(
        record
          ? { doc: next, past: [...past, doc].slice(-HISTORY_LIMIT), future: [] }
          : { doc: next },
      );
    };

    return {
      template,
      doc: initialDoc ?? createInitialDoc(template),
      past: [],
      future: [],
      selectedSlotId: null,

      selectSlot: (slotId) => set({ selectedSlotId: slotId }),

      checkpoint: () => {
        const { doc, past } = get();
        if (past.at(-1) === doc) return;
        set({ past: [...past, doc].slice(-HISTORY_LIMIT), future: [] });
      },

      setSlotImage: (slotId, image) => {
        const { doc } = get();
        commit({ ...doc, slots: { ...doc.slots, [slotId]: image } });
      },

      updateSlotImage: (slotId, patch, options) => {
        const { doc } = get();
        const current = doc.slots[slotId];
        if (!current) return;
        commit(
          { ...doc, slots: { ...doc.slots, [slotId]: { ...current, ...patch } } },
          options?.record ?? true,
        );
      },

      removeSlotImage: (slotId) => {
        const { doc } = get();
        if (!doc.slots[slotId]) return;
        commit({ ...doc, slots: { ...doc.slots, [slotId]: undefined } });
      },

      shuffleImages: () => {
        const { doc } = get();
        const filled = template.slots.map((s) => s.id).filter((id) => doc.slots[id]);
        if (filled.length < 2) return;
        const images = filled.map((id) => doc.slots[id]!);
        for (let i = images.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [images[i], images[j]] = [images[j], images[i]];
        }
        const slots = { ...doc.slots };
        // O enquadramento de um espaço não serve para outro: volta ao centro.
        filled.forEach((id, i) => {
          slots[id] = { ...images[i], zoom: 1, offsetX: 0, offsetY: 0 };
        });
        commit({ ...doc, slots });
      },

      updateText: (textId, patch, options) => {
        const { doc } = get();
        if (!doc.texts.some((t) => t.id === textId)) return;
        commit(
          { ...doc, texts: doc.texts.map((t) => (t.id === textId ? { ...t, ...patch } : t)) },
          options?.record ?? true,
        );
      },

      addText: () => {
        const { doc } = get();
        const text = createTextState(template, doc.texts);
        commit({ ...doc, texts: [...doc.texts, text] });
        return text.id;
      },

      removeText: (textId) => {
        const { doc } = get();
        if (!doc.texts.some((t) => t.id === textId)) return;
        commit({ ...doc, texts: doc.texts.filter((t) => t.id !== textId) });
      },

      moveText: (textId, direction) => {
        const { doc } = get();
        const from = doc.texts.findIndex((t) => t.id === textId);
        const to = from + direction;
        if (from < 0 || to < 0 || to >= doc.texts.length) return;
        const texts = [...doc.texts];
        [texts[from], texts[to]] = [texts[to], texts[from]];
        commit({ ...doc, texts });
      },

      resetTexts: () => {
        const { doc } = get();
        commit({ ...doc, texts: createInitialDoc(template).texts });
      },

      setFiltersEnabled: (enabled) => {
        const { doc } = get();
        if (doc.filtersEnabled === enabled) return;
        commit({ ...doc, filtersEnabled: enabled });
      },

      setSlotFilterOff: (slotId, off) => {
        const { doc } = get();
        const current = doc.slots[slotId];
        if (!current || Boolean(current.filterOff) === off) return;
        commit({ ...doc, slots: { ...doc.slots, [slotId]: { ...current, filterOff: off } } });
      },

      setAllSlotFiltersOff: () => {
        const { doc } = get();
        const changed = Object.keys(doc.slots).filter((id) => {
          const image = doc.slots[id];
          return image && !image.filterOff;
        });
        if (changed.length === 0) return;
        const slots = { ...doc.slots };
        for (const id of changed) slots[id] = { ...slots[id]!, filterOff: true };
        commit({ ...doc, slots });
      },

      setCartoon: (slotId, on) => {
        const { doc } = get();
        const ids = slotId ? [slotId] : Object.keys(doc.slots);
        const changed = ids.filter((id) => {
          const image = doc.slots[id];
          return image && Boolean(image.cartoon) !== on;
        });
        if (changed.length === 0) return;
        const slots = { ...doc.slots };
        for (const id of changed) slots[id] = { ...slots[id]!, cartoon: on };
        commit({ ...doc, slots });
      },

      clearImages: () => {
        const { doc } = get();
        if (!Object.values(doc.slots).some(Boolean)) return;
        commit({ ...doc, slots: {} });
      },

      resetTextPositions: () => {
        const { doc } = get();
        const texts = doc.texts.map((t) => {
          const def = template.texts.find((d) => d.id === t.templateId);
          const { x, y } = def ? textStateFromDef(def) : createTextState(template, []);
          return t.x === x && t.y === y ? t : { ...t, x, y };
        });
        if (texts.every((t, i) => t === doc.texts[i])) return;
        commit({ ...doc, texts });
      },

      undo: () => {
        const { past, doc, future } = get();
        const previous = past.at(-1);
        if (!previous) return;
        set({ doc: previous, past: past.slice(0, -1), future: [doc, ...future] });
      },

      redo: () => {
        const { past, doc, future } = get();
        const [next, ...rest] = future;
        if (!next) return;
        set({ doc: next, past: [...past, doc], future: rest });
      },
    };
  });
}

export type EditorStore = ReturnType<typeof createEditorStore>;
