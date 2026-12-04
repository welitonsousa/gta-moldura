"use client";

import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import { useEditor } from "../../store/editor-context";

export function EditorToolbar({ onAddPhotos }: { onAddPhotos: () => void }) {
  const canUndo = useEditor((s) => s.past.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const undo = useEditor((s) => s.undo);
  const redo = useEditor((s) => s.redo);
  const shuffle = useEditor((s) => s.shuffleImages);
  const clearImages = useEditor((s) => s.clearImages);
  const resetTextPositions = useEditor((s) => s.resetTextPositions);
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
        onClick={resetTextPositions}
        title="Voltar os textos para a posição original"
      >
        Resetar textos
      </Button>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="danger" className="px-2.5" disabled={filled === 0}>
            Remover fotos
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remover todas as fotos?</DialogTitle>
            <DialogDescription>
              Todas as fotos saem da moldura. Os textos continuam como estão. Dá para desfazer com
              Ctrl+Z.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="ghost">Cancelar</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="destructive" onClick={clearImages}>
                Remover fotos
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
