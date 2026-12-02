export interface SlotImage {
  /** Object URL (blob:) da imagem escolhida. A imagem nunca sai do navegador. */
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  zoom: number;
  offsetX: number;
  offsetY: number;
  /** O usuário desligou o filtro de cor da capa só nesta foto. */
  filterOff?: boolean;
}

export interface TextState {
  content: string;
  visible: boolean;
  color: string;
  fontSize: number;
}

/** Tudo que o usuário editou. É o que entra no histórico de desfazer e refazer. */
export interface EditorDoc {
  slots: Record<string, SlotImage | undefined>;
  texts: Record<string, TextState>;
  /** Filtros de cor da capa (ex.: tons do GTA III) ligados para todas as fotos. */
  filtersEnabled: boolean;
}
