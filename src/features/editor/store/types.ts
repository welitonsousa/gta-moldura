import type { FontKey } from "@/features/templates/types";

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
  /** Foto transformada em desenho, no estilo das ilustrações do GTA San Andreas. */
  cartoon?: boolean;
}

/**
 * Um texto da moldura. A lista começa com os textos da capa e o usuário pode adicionar,
 * remover, trocar a fonte e mover cada um.
 */
export interface TextState {
  id: string;
  /** Texto da moldura de onde este veio (mantém arte, contorno e estilo da capa). */
  templateId?: string;
  /** Nome mostrado no painel. */
  label: string;
  content: string;
  visible: boolean;
  color: string;
  fontSize: number;
  font: FontKey;
  /** Centro horizontal do texto, em pixels do canvas. */
  x: number;
  /** Topo da caixa do texto, em pixels do canvas. */
  y: number;
  /** Curvatura: -100 (para baixo) a 100 (arco para cima). 0 = reto. */
  curve: number;
  strokeColor: string;
  /** Espessura do contorno, em pixels do canvas. 0 = sem contorno. */
  strokeWidth: number;
}

/** Tudo que o usuário editou. É o que entra no histórico de desfazer e refazer. */
export interface EditorDoc {
  slots: Record<string, SlotImage | undefined>;
  /** Em ordem de desenho entre textos de mesma camada (o último fica na frente). */
  texts: TextState[];
  /** Filtros de cor da capa (ex.: tons do GTA III) ligados para todas as fotos. */
  filtersEnabled: boolean;
}
