"use client";

import { useEffect } from "react";
import { useEditorStoreApi } from "../store/editor-context";
import { useAddImages } from "./use-add-images";

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/** Atalhos de teclado e colar imagem (Ctrl+V). */
export function useEditorShortcuts() {
  const store = useEditorStoreApi();
  const addImages = useAddImages();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      const { undo, redo, selectedSlotId, removeSlotImage, selectSlot } = store.getState();
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && key === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && key === "y") {
        e.preventDefault();
        redo();
      } else if ((key === "delete" || key === "backspace") && selectedSlotId) {
        e.preventDefault();
        removeSlotImage(selectedSlotId);
      } else if (key === "escape") {
        selectSlot(null);
      }
    };

    const onPaste = (e: ClipboardEvent) => {
      if (isTyping(e.target)) return;
      const files = [...(e.clipboardData?.files ?? [])];
      if (files.length === 0) return;
      e.preventDefault();
      void addImages(files, store.getState().selectedSlotId);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("paste", onPaste);
    };
  }, [store, addImages]);
}
