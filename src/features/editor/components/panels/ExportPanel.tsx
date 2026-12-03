"use client";

import type Konva from "konva";
import { useState, useSyncExternalStore, type RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import {
  canShareFiles,
  downloadBlob,
  renderStage,
  shareBlob,
  type ExportFormat,
} from "@/features/export/export-stage";
import { whenCartoonsReady } from "../../lib/cartoon-image";
import { useEditor } from "../../store/editor-context";

const noopSubscribe = () => () => {};

export function ExportPanel({ stageRef }: { stageRef: RefObject<Konva.Stage | null> }) {
  const template = useEditor((s) => s.template);
  const selectSlot = useEditor((s) => s.selectSlot);
  const [format, setFormat] = useState<ExportFormat>("png");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shareSupported = useSyncExternalStore(noopSubscribe, canShareFiles, () => false);

  const fileName = `moldura-${template.slug}.${format === "png" ? "png" : "jpg"}`;

  const run = async (action: (blob: Blob) => Promise<unknown> | void) => {
    const stage = stageRef.current;
    if (!stage) return;
    setBusy(true);
    setError(null);
    selectSlot(null);
    try {
      // Fotos ainda virando desenho: espera terminar e o canvas redesenhar.
      await whenCartoonsReady();
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const blob = await renderStage(stage, template.canvas.width, format);
      await action(blob);
    } catch {
      setError("Não foi possível gerar a imagem. Tente novamente.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title="Baixar">
      <div className="mb-3 flex gap-2" role="radiogroup" aria-label="Formato">
        {(["png", "jpeg"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={format === f}
            onClick={() => setFormat(f)}
            className={`flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
              format === f
                ? "border-[var(--accent)] bg-[var(--accent)]/15 text-white"
                : "border-white/10 text-white/60 hover:text-white"
            }`}
          >
            {f === "png" ? "PNG (melhor qualidade)" : "JPG (arquivo menor)"}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="primary"
          className="flex-1"
          disabled={busy}
          onClick={() => run((blob) => downloadBlob(blob, fileName))}
        >
          {busy ? "Gerando…" : "Baixar imagem"}
        </Button>
        {shareSupported && (
          <Button
            disabled={busy}
            onClick={() => run((blob) => shareBlob(blob, fileName, template.name))}
          >
            Compartilhar
          </Button>
        )}
      </div>
      <p className="mt-3 text-xs text-white/50">
        {template.canvas.width}×{template.canvas.height} px. Suas fotos são processadas no seu
        aparelho e não são enviadas para nenhum servidor.
      </p>
      {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
    </Panel>
  );
}
