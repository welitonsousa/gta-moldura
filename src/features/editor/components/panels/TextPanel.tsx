"use client";

import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import type { FontKey } from "@/features/templates/types";
import { fontOptions } from "@/lib/fonts";
import { baseTextDef } from "../../lib/text-items";
import { useEditor } from "../../store/editor-context";
import type { TextState } from "../../store/types";

const fieldClass =
  "min-w-0 flex-1 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none focus:border-[var(--accent)] disabled:opacity-40";
const iconButtonClass = "px-2 py-1 text-xs";
/** Espessura máxima do contorno, em pixels do canvas. */
const MAX_STROKE_WIDTH = 30;

export function TextPanel() {
  const texts = useEditor((s) => s.doc.texts);
  const addText = useEditor((s) => s.addText);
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
      <div className="space-y-3">
        <p className="text-xs text-white/50">
          Use os sliders Horizontal e Vertical para mudar a posição de um texto.
        </p>
        {texts.map((text, index) => (
          <TextItem
            key={text.id}
            text={text}
            first={index === 0}
            last={index === texts.length - 1}
          />
        ))}
        <Button
          className="w-full"
          onClick={() => {
            const id = addText();
            // Leva o foco para o campo do texto novo, pronto para digitar.
            requestAnimationFrame(() => document.getElementById(`text-${id}`)?.focus());
          }}
        >
          + Adicionar texto
        </Button>
      </div>
    </Panel>
  );
}

function TextItem({ text, first, last }: { text: TextState; first: boolean; last: boolean }) {
  const template = useEditor((s) => s.template);
  const checkpoint = useEditor((s) => s.checkpoint);
  const updateText = useEditor((s) => s.updateText);
  const removeText = useEditor((s) => s.removeText);
  const moveText = useEditor((s) => s.moveText);

  const base = baseTextDef(template, text);
  const { width, height } = template.canvas;
  const inputId = `text-${text.id}`;
  const disabled = !text.visible;
  const name = text.label.toLowerCase();

  /** Edição contínua (digitação, slider): um passo só no desfazer. */
  const live = (patch: Partial<TextState>) => updateText(text.id, patch, { record: false });

  return (
    <div className="space-y-2 rounded-lg border border-white/10 bg-black/20 p-3">
      <div className="flex items-center gap-2">
        <label htmlFor={inputId} className="flex-1 truncate text-sm font-medium text-white/80">
          {text.label}
        </label>
        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-white/60">
          <input
            type="checkbox"
            checked={text.visible}
            onChange={(e) => updateText(text.id, { visible: e.target.checked })}
            className="accent-[var(--accent)]"
          />
          Mostrar
        </label>
        <Button
          variant="ghost"
          className={iconButtonClass}
          disabled={first}
          aria-label={`Levar ${name} para trás`}
          title="Para trás"
          onClick={() => moveText(text.id, -1)}
        >
          ↑
        </Button>
        <Button
          variant="ghost"
          className={iconButtonClass}
          disabled={last}
          aria-label={`Trazer ${name} para frente`}
          title="Para frente"
          onClick={() => moveText(text.id, 1)}
        >
          ↓
        </Button>
        <Button
          variant="danger"
          className={iconButtonClass}
          aria-label={`Remover ${name}`}
          title="Remover"
          onClick={() => removeText(text.id)}
        >
          ✕
        </Button>
      </div>

      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={text.content}
          maxLength={60}
          disabled={disabled}
          onFocus={checkpoint}
          onChange={(e) => live({ content: e.target.value })}
          className={fieldClass}
        />
        <input
          type="color"
          aria-label={`Cor do ${name}`}
          value={text.color}
          disabled={disabled}
          onFocus={checkpoint}
          onChange={(e) => live({ color: e.target.value })}
          className="h-9 w-10 cursor-pointer rounded-lg border border-white/10 bg-transparent disabled:opacity-40"
        />
      </div>

      <select
        aria-label={`Fonte do ${name}`}
        value={text.font}
        disabled={disabled}
        onChange={(e) => updateText(text.id, { font: e.target.value as FontKey })}
        className={fieldClass + " w-full"}
      >
        {fontOptions.map((f) => (
          <option key={f.key} value={f.key}>
            {f.label}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-3 text-xs text-white/60">
        <span className="w-16">Contorno</span>
        <input
          type="color"
          aria-label={`Cor do contorno do ${name}`}
          value={text.strokeColor}
          disabled={disabled || text.strokeWidth === 0}
          onFocus={checkpoint}
          onChange={(e) => live({ strokeColor: e.target.value })}
          className="h-7 w-9 cursor-pointer rounded-md border border-white/10 bg-transparent disabled:opacity-40"
        />
        <input
          type="range"
          aria-label={`Espessura do contorno do ${name}`}
          min={0}
          max={MAX_STROKE_WIDTH}
          value={text.strokeWidth}
          disabled={disabled}
          onPointerDown={checkpoint}
          onKeyDown={checkpoint}
          onChange={(e) => live({ strokeWidth: Number(e.target.value) })}
          className="flex-1 accent-[var(--accent)]"
        />
        <span className="w-12 text-right tabular-nums">
          {text.strokeWidth === 0 ? "Sem" : `${text.strokeWidth} px`}
        </span>
      </div>

      <Slider
        label="Tamanho"
        min={Math.round(base.fontSize * 0.4)}
        max={Math.round(base.fontSize * 1.6)}
        value={text.fontSize}
        disabled={disabled}
        onStart={checkpoint}
        onChange={(fontSize) => live({ fontSize })}
      />
      <Slider
        label="Curvatura"
        min={-100}
        max={100}
        value={text.curve}
        disabled={disabled}
        onStart={checkpoint}
        onChange={(curve) => live({ curve: snapToStraight(curve) })}
        hint={text.curve === 0 ? "Reta" : text.curve > 0 ? "Arco ↑" : "Arco ↓"}
      />
      <Slider
        label="Horizontal"
        min={0}
        max={width}
        value={Math.round(text.x)}
        disabled={disabled}
        onStart={checkpoint}
        onChange={(x) => live({ x })}
      />
      <Slider
        label="Vertical"
        min={Math.round(-text.fontSize / 2)}
        max={Math.round(height - text.fontSize / 2)}
        value={Math.round(text.y)}
        disabled={disabled}
        onStart={checkpoint}
        onChange={(y) => live({ y })}
      />
    </div>
  );
}

/** Perto do meio, a curvatura "gruda" no zero: fica fácil voltar o texto a ser reto. */
function snapToStraight(curve: number) {
  return Math.abs(curve) <= 4 ? 0 : curve;
}

function Slider({
  label,
  min,
  max,
  value,
  disabled,
  hint,
  onStart,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  value: number;
  disabled: boolean;
  /** Texto curto ao lado do slider (ex.: "Reta"). */
  hint?: string;
  onStart: () => void;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex items-center gap-3 text-xs text-white/60">
      <span className="w-16">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onPointerDown={onStart}
        onKeyDown={onStart}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 accent-[var(--accent)]"
      />
      {hint !== undefined && <span className="w-12 text-right tabular-nums">{hint}</span>}
    </label>
  );
}
