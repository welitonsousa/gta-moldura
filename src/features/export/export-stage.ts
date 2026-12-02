import type Konva from "konva";

export type ExportFormat = "png" | "jpeg";

/** Nós com este nome (seleção, dicas de "adicionar foto") não aparecem na imagem final. */
export const UI_ONLY_NAME = "ui-only";

/**
 * Gera a imagem final na resolução original da moldura, independente
 * do tamanho em que o editor aparece na tela.
 */
export async function renderStage(
  stage: Konva.Stage,
  canvasWidth: number,
  format: ExportFormat,
): Promise<Blob> {
  const uiNodes = stage.find(`.${UI_ONLY_NAME}`).filter((n) => n.visible());
  uiNodes.forEach((n) => n.hide());
  try {
    const blob = await stage.toBlob({
      mimeType: format === "png" ? "image/png" : "image/jpeg",
      quality: 0.92,
      pixelRatio: canvasWidth / stage.width(),
    });
    if (!(blob instanceof Blob)) throw new Error("Falha ao gerar a imagem.");
    return blob;
  } finally {
    uiNodes.forEach((n) => n.show());
  }
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Compartilha pelo menu nativo do celular (Web Share API), quando disponível. */
export async function shareBlob(blob: Blob, fileName: string, title: string): Promise<boolean> {
  const file = new File([blob], fileName, { type: blob.type });
  if (!navigator.canShare?.({ files: [file] })) return false;
  try {
    await navigator.share({ files: [file], title });
  } catch (err) {
    // Usuário cancelou o menu de compartilhar: não é erro.
    if ((err as DOMException).name !== "AbortError") throw err;
  }
  return true;
}

export function canShareFiles(): boolean {
  if (typeof navigator === "undefined" || !navigator.canShare) return false;
  const probe = new File([new Blob()], "probe.png", { type: "image/png" });
  return navigator.canShare({ files: [probe] });
}
