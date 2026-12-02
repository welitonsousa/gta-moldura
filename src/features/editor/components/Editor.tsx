"use client";

import type Konva from "konva";
import { useRef, useState, type DragEvent } from "react";
import type { FrameTemplate } from "@/features/templates/types";
import { useAddImages } from "../hooks/use-add-images";
import { useEditorShortcuts } from "../hooks/use-editor-shortcuts";
import { useElementWidth } from "../hooks/use-element-width";
import { EditorStoreProvider, useEditorStoreApi } from "../store/editor-context";
import { FrameCanvas } from "./canvas/FrameCanvas";
import { EditorToolbar } from "./panels/EditorToolbar";
import { ExportPanel } from "./panels/ExportPanel";
import { FilterPanel } from "./panels/FilterPanel";
import { SlotPanel } from "./panels/SlotPanel";
import { TextPanel } from "./panels/TextPanel";

export default function Editor({ template }: { template: FrameTemplate }) {
  return (
    <EditorStoreProvider template={template}>
      <Workspace />
    </EditorStoreProvider>
  );
}

function Workspace() {
  const store = useEditorStoreApi();
  const addImages = useAddImages();
  const stageRef = useRef<Konva.Stage>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  /** Espaço que receberá a foto escolhida no seletor (null = preencher vazios). */
  const targetSlotRef = useRef<string | null>(null);
  const [containerRef, containerWidth] = useElementWidth<HTMLDivElement>();
  const [dragging, setDragging] = useState(false);

  useEditorShortcuts();

  const openPicker = (slotId: string | null) => {
    targetSlotRef.current = slotId;
    const input = fileInputRef.current;
    if (!input) return;
    // Só permite várias fotos quando é para preencher os espaços vazios.
    input.multiple = slotId === null;
    input.click();
  };

  const slotAtClientPoint = (clientX: number, clientY: number): string | null => {
    const stage = stageRef.current;
    if (!stage) return null;
    const rect = stage.container().getBoundingClientRect();
    const scale = stage.scaleX();
    const x = (clientX - rect.left) / scale;
    const y = (clientY - rect.top) / scale;
    const slot = store
      .getState()
      .template.slots.find(
        (s) => x >= s.x && x <= s.x + s.width && y >= s.y && y <= s.y + s.height,
      );
    return slot?.id ?? null;
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    void addImages(e.dataTransfer.files, slotAtClientPoint(e.clientX, e.clientY));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 space-y-3">
        <EditorToolbar onAddPhotos={() => openPicker(null)} />
        <div
          ref={containerRef}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          // Largura limitada pela altura da tela (proporção 4:5), para a moldura caber inteira.
          className={`relative mx-auto w-full max-w-[min(640px,calc((100dvh-180px)*0.8))] min-w-[280px] overflow-hidden rounded-lg shadow-2xl ring-2 shadow-black/60 transition ${
            dragging ? "ring-[var(--accent)]" : "ring-transparent"
          }`}
        >
          <FrameCanvas
            stageRef={stageRef}
            displayWidth={containerWidth}
            onRequestFile={(slotId) => openPicker(slotId)}
          />
        </div>
      </div>

      <aside className="space-y-4">
        <SlotPanel onReplace={(slotId) => openPicker(slotId)} />
        <FilterPanel />
        <TextPanel />
        <ExportPanel stageRef={stageRef} />
      </aside>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const files = e.target.files;
          if (files?.length) void addImages(files, targetSlotRef.current);
          e.target.value = "";
        }}
      />
    </div>
  );
}
