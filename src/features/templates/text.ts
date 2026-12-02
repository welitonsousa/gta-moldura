import type { TextDef } from "./types";

/** Aplica as transformações de estilo do texto (por exemplo, caixa alta). */
export function formatText(def: Pick<TextDef, "uppercase">, content: string): string {
  return def.uppercase ? content.toLocaleUpperCase("pt-BR") : content;
}
