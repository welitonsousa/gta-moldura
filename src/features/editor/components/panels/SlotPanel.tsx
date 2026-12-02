"use client";

import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { fitImage, MAX_ZOOM, MIN_ZOOM } from "../../lib/geometry";
import { useEditor } from "../../store/editor-context";

export function SlotPanel({ onReplace }: { onReplace: (slotId: string) => void }) {
  const template = useEditor((s) => s.template);
  const selectedSlotId = useEditor((s) => s.selectedSlotId);
  const image = useEditor((s) => (s.selectedSlotId ? s.doc.slots[s.selectedSlotId] : undefined));
  const checkpoint = useEditor((s) => s.checkpoint);
  const updateSlotImage = useEditor((s) => s.updateSlotImage);
  const removeSlotImage = useEditor((s) => s.removeSlotImage);
  const filtersEnabled = useEditor((s) => s.doc.filtersEnabled);
  const setSlotFilterOff = useEditor((s) => s.setSlotFilterOff);

  const slotIndex = template.slots.findIndex((s) => s.id === selectedSlotId);
  const slot = template.slots[slotIndex];

  if (!slot || !image) {
    return (
      <Panel title="Foto">
        <p className="text-sm text-white/60">
          Toque em um espaço vazio para escolher uma foto. Você também pode arrastar arquivos para a
          moldura ou colar com Ctrl+V.
        </p>
      </Panel>
    );
  }

  const handleZoom = (zoom: number) => {
    // Mantém o mesmo ponto no centro ao aproximar ou afastar.
    const ratio = zoom / image.zoom;
    const next = fitImage(
      { width: image.naturalWidth, height: image.naturalHeight },
      slot,
      zoom,
      image.offsetX * ratio,
      image.offsetY * ratio,
    );
    updateSlotImage(
      slot.id,
      { zoom, offsetX: next.offsetX, offsetY: next.offsetY },
      { record: false },
    );
  };

  return (
    <Panel title={`Foto ${slotIndex + 1}`}>
      <p className="mb-3 text-sm text-white/60">Arraste a foto na moldura para enquadrar.</p>
      <label className="mb-4 block text-sm">
        <span className="mb-1 flex justify-between text-white/80">
          Zoom <span className="tabular-nums">{Math.round(image.zoom * 100)}%</span>
        </span>
        <input
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.01}
          value={image.zoom}
          onPointerDown={checkpoint}
          onKeyDown={checkpoint}
          onChange={(e) => handleZoom(Number(e.target.value))}
          className="w-full accent-[var(--accent)]"
        />
      </label>
      {slot.filter && filtersEnabled && (
        <label className="mb-4 flex cursor-pointer items-center gap-2 text-sm text-white/80">
          <input
            type="checkbox"
            checked={!image.filterOff}
            onChange={(e) => setSlotFilterOff(slot.id, !e.target.checked)}
            className="accent-[var(--accent)]"
          />
          Filtro de cor nesta foto
          <span
            aria-hidden="true"
            className="ml-auto h-3 w-12 rounded-sm"
            style={{
              background: `linear-gradient(90deg, ${slot.filter.shadow}, ${slot.filter.mid}, ${slot.filter.highlight})`,
            }}
          />
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => onReplace(slot.id)}>Trocar foto</Button>
        <Button
          onClick={() => updateSlotImage(slot.id, { zoom: 1, offsetX: 0, offsetY: 0 })}
          disabled={image.zoom === 1 && image.offsetX === 0 && image.offsetY === 0}
        >
          Centralizar
        </Button>
        <Button variant="danger" onClick={() => removeSlotImage(slot.id)}>
          Remover
        </Button>
      </div>
    </Panel>
  );
}
