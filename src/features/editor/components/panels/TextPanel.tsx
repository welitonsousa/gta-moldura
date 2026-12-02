"use client";

import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { useEditor } from "../../store/editor-context";

export function TextPanel() {
  const template = useEditor((s) => s.template);
  const texts = useEditor((s) => s.doc.texts);
  const checkpoint = useEditor((s) => s.checkpoint);
  const updateText = useEditor((s) => s.updateText);
  const resetTexts = useEditor((s) => s.resetTexts);

  return (
    <Panel
      title="Textos"
      action={
        <Button variant="ghost" className="px-2 py-1 text-xs" onClick={resetTexts}>
          Restaurar
        </Button>
      }
    >
      <div className="space-y-4">
        {template.texts.map((def) => {
          const state = texts[def.id];
          if (!state) return null;
          const inputId = `text-${def.id}`;
          return (
            <div key={def.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor={inputId} className="text-sm font-medium text-white/80">
                  {def.label}
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-white/60">
                  <input
                    type="checkbox"
                    checked={state.visible}
                    onChange={(e) => updateText(def.id, { visible: e.target.checked })}
                    className="accent-[var(--accent)]"
                  />
                  Mostrar
                </label>
              </div>
              <div className="flex gap-2">
                <input
                  id={inputId}
                  type="text"
                  value={state.content}
                  maxLength={60}
                  disabled={!state.visible}
                  onFocus={checkpoint}
                  onChange={(e) =>
                    updateText(def.id, { content: e.target.value }, { record: false })
                  }
                  className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none focus:border-[var(--accent)] disabled:opacity-40"
                />
                <input
                  type="color"
                  aria-label={`Cor do ${def.label.toLowerCase()}`}
                  value={state.color}
                  disabled={!state.visible}
                  onFocus={checkpoint}
                  onChange={(e) => updateText(def.id, { color: e.target.value }, { record: false })}
                  className="h-9 w-10 cursor-pointer rounded-lg border border-white/10 bg-transparent disabled:opacity-40"
                />
              </div>
              <label className="flex items-center gap-3 text-xs text-white/60">
                Tamanho
                <input
                  type="range"
                  min={Math.round(def.fontSize * 0.4)}
                  max={Math.round(def.fontSize * 1.6)}
                  value={state.fontSize}
                  disabled={!state.visible}
                  onPointerDown={checkpoint}
                  onKeyDown={checkpoint}
                  onChange={(e) =>
                    updateText(def.id, { fontSize: Number(e.target.value) }, { record: false })
                  }
                  className="flex-1 accent-[var(--accent)]"
                />
              </label>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
