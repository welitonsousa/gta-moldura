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
  const setAllSlotFiltersOff = useEditor((s) => s.setAllSlotFiltersOff);
  const anyFilterOn = useEditor((s) =>
    Object.values(s.doc.slots).some((img) => img && !img.filterOff),
  );
  const setCartoon = useEditor((s) => s.setCartoon);
  const filledCount = useEditor((s) => Object.values(s.doc.slots).filter(Boolean).length);
  const cartoonCount = useEditor(
    (s) => Object.values(s.doc.slots).filter((img) => img?.cartoon).length,
  );
  const allCartoon = cartoonCount === filledCount;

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
      <div className="mb-4 rounded-lg border border-white/10 bg-black/20">
        <label className="flex cursor-pointer items-start gap-3 p-3">
          <span className="flex-1 text-sm">
            <span className="font-medium text-white/90">Estilo desenho</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-white/55">
              Vira ilustração com cores chapadas e traço de tinta, como as artes do San Andreas.
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={Boolean(image.cartoon)}
            onChange={(e) => setCartoon(slot.id, e.target.checked)}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-white/15 transition peer-checked:bg-[var(--accent)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)]/60 after:absolute after:top-0.5 after:left-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-4"
          />
        </label>
        {filledCount > 1 && (
          <div className="flex items-center justify-between border-t border-white/10 px-3 py-2 text-xs">
            <span className="text-white/50">
              {allCartoon
                ? "Todas as fotos em desenho"
                : `${cartoonCount} de ${filledCount} fotos em desenho`}
            </span>
            <button
              type="button"
              onClick={() => setCartoon(null, !allCartoon)}
              className="font-semibold text-[var(--accent)] transition hover:brightness-125"
            >
              {allCartoon ? "Tirar de todas" : "Aplicar em todas"}
            </button>
          </div>
        )}
      </div>
      {slot.filter && filtersEnabled && (
        <div className="mb-4 space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-white/80">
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
          {filledCount > 1 && (
            <Button
              variant="ghost"
              className="w-full px-2 py-1 text-xs"
              onClick={setAllSlotFiltersOff}
              disabled={!anyFilterOn}
            >
              Remover filtro de cor em todas as imagens
            </Button>
          )}
        </div>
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
