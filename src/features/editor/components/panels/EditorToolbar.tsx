"use client";

import { Button } from "@/components/ui/Button";
import { useEditor } from "../../store/editor-context";

export function EditorToolbar({ onAddPhotos }: { onAddPhotos: () => void }) {
  const canUndo = useEditor((s) => s.past.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const undo = useEditor((s) => s.undo);
  const redo = useEditor((s) => s.redo);
  const shuffle = useEditor((s) => s.shuffleImages);
  const clearAll = useEditor((s) => s.clearAll);
  const total = useEditor((s) => s.template.slots.length);
  const filled = useEditor((s) => s.template.slots.filter((slot) => s.doc.slots[slot.id]).length);

  return (
    <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
      <Button variant="primary" onClick={onAddPhotos} disabled={filled === total}>
        Adicionar fotos
      </Button>
      <span className="mr-auto pl-2 text-sm text-white/60 tabular-nums">
        {filled}/{total}
      </span>
      <Button
        variant="ghost"
        className="px-2.5"
        onClick={undo}
        disabled={!canUndo}
        title="Desfazer (Ctrl+Z)"
        aria-label="Desfazer"
      >
        ↶<span className="hidden sm:inline">Desfazer</span>
      </Button>
      <Button
        variant="ghost"
        className="px-2.5"
        onClick={redo}
        disabled={!canRedo}
        title="Refazer (Ctrl+Shift+Z)"
        aria-label="Refazer"
      >
        ↷<span className="hidden sm:inline">Refazer</span>
      </Button>
      <Button
        variant="ghost"
        className="px-2.5"
        onClick={shuffle}
        disabled={filled < 2}
        title="Trocar as fotos de lugar"
      >
        Embaralhar
      </Button>
      <Button
        variant="ghost"
        className="px-2.5"
        onClick={clearAll}
        disabled={filled === 0 && !canUndo}
      >
        Recomeçar
      </Button>
    </div>
  );
}
