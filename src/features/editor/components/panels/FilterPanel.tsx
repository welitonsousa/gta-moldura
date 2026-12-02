"use client";

import { Panel } from "@/components/ui/Panel";
import { useEditor } from "../../store/editor-context";

/** Liga/desliga os filtros de cor da capa (só aparece em molduras que têm filtros). */
export function FilterPanel() {
  // Seleciona o template (referência estável) e deriva a lista aqui: um seletor que
  // devolve um array novo a cada leitura faria o Zustand re-renderizar sem parar.
  const template = useEditor((s) => s.template);
  const enabled = useEditor((s) => s.doc.filtersEnabled);
  const setFiltersEnabled = useEditor((s) => s.setFiltersEnabled);

  const swatches = template.slots.flatMap((slot) => (slot.filter ? [slot.filter] : []));
  if (swatches.length === 0) return null;

  return (
    <Panel title="Cor das fotos">
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => setFiltersEnabled(e.target.checked)}
          className="mt-1 accent-[var(--accent)]"
        />
        <span className="text-sm">
          <span className="font-medium text-white/90">Filtro de cor da capa</span>
          <span className="mt-0.5 block text-white/60">
            Pinta cada foto com os tons do seu quadro, como na capa original. Desligue para usar as
            cores reais das fotos.
          </span>
        </span>
      </label>
      <div className="mt-3 flex gap-1" aria-hidden="true">
        {swatches.map((f, i) => (
          <span
            key={i}
            className={`h-3 flex-1 rounded-sm transition ${enabled ? "" : "opacity-25 grayscale"}`}
            style={{ background: `linear-gradient(90deg, ${f.shadow}, ${f.mid}, ${f.highlight})` }}
          />
        ))}
      </div>
    </Panel>
  );
}
