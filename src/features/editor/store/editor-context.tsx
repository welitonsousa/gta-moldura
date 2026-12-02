"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import type { FrameTemplate } from "@/features/templates/types";
import { createEditorStore, type EditorState, type EditorStore } from "./editor-store";

/**
 * Cada editor tem a sua própria store (e não uma global).
 * Isso permite, no futuro, ter dois editores na mesma tela (modo comparar).
 */
const EditorStoreContext = createContext<EditorStore | null>(null);

export function EditorStoreProvider({
  template,
  children,
}: {
  template: FrameTemplate;
  children: ReactNode;
}) {
  const [store] = useState(() => createEditorStore(template));
  return <EditorStoreContext.Provider value={store}>{children}</EditorStoreContext.Provider>;
}

export function useEditorStoreApi(): EditorStore {
  const store = useContext(EditorStoreContext);
  if (!store) throw new Error("useEditor precisa estar dentro de <EditorStoreProvider>");
  return store;
}

export function useEditor<T>(selector: (state: EditorState) => T): T {
  return useStore(useEditorStoreApi(), selector);
}
