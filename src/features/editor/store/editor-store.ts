import { createStore } from "zustand/vanilla";
import type { FrameTemplate } from "@/features/templates/types";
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
  updateText: (textId: string, patch: Partial<TextState>, options?: { record?: boolean }) => void;
  resetTexts: () => void;
  /** Liga ou desliga os filtros de cor da capa para todas as fotos. */
  setFiltersEnabled: (enabled: boolean) => void;
  /** Liga ou desliga o filtro de cor só na foto deste quadro. */
  setSlotFilterOff: (slotId: string, off: boolean) => void;
  clearAll: () => void;
  undo: () => void;
  redo: () => void;
}

export function createInitialDoc(template: FrameTemplate): EditorDoc {
  return {
    slots: {},
    texts: Object.fromEntries(
      template.texts.map((t) => [
        t.id,
        {
          content: t.defaultContent,
          visible: t.visibleByDefault !== false,
          color: t.color,
          fontSize: t.fontSize,
        },
      ]),
    ),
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
        const current = doc.texts[textId];
        if (!current) return;
        commit(
          { ...doc, texts: { ...doc.texts, [textId]: { ...current, ...patch } } },
          options?.record ?? true,
        );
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

      clearAll: () => commit(createInitialDoc(template)),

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
