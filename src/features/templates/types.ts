/**
 * Uma moldura é só dados: o editor, a prévia e o SEO leem esta mesma estrutura.
 * Para criar uma moldura nova, basta criar um arquivo em `data/` e registrar em `registry.ts`.
 * Todas as medidas estão em pixels do canvas final (resolução de exportação).
 */

export type FontKey =
  | "anton"
  | "oswald"
  | "pacifico"
  | "bebas"
  /** Logo "grand theft auto": Pricedown se instalada (ver README), senão Passion One. */
  | "logo"
  /** Cursiva do Vice City. */
  | "script"
  /** Gótica do San Andreas. */
  | "blackletter"
  /** Serifada grossa (IV). */
  | "slab";

export type Fill =
  | { type: "solid"; color: string }
  /** `angle` em graus: 0 = esquerda→direita, 90 = cima→baixo. */
  | { type: "linear"; angle: number; stops: Array<[offset: number, color: string]> };

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Filtro de cor aplicado à foto de um quadro (ex.: os tons chapados do GTA III).
 * `tritone`: a luminosidade da foto vira três cores (sombra, meio-tom e luz).
 * `levels` deixa o resultado "chapado", como ilustração (0 = degradê suave).
 */
export interface SlotFilter {
  type: "tritone";
  shadow: string;
  mid: string;
  highlight: string;
  levels?: number;
}

export interface SlotDef extends Rect {
  id: string;
  /** Rotação em graus, em torno do centro do espaço. */
  rotation?: number;
  /** Filtro de cor da capa para este quadro. O usuário pode desligar. */
  filter?: SlotFilter;
  /**
   * Formato do quadro quando não é retângulo (ex.: bordas inclinadas do GTA VI):
   * pontos absolutos [x1, y1, x2, y2, ...] dentro da caixa x/y/width/height.
   * A foto é enquadrada na caixa e recortada pelo polígono.
   */
  shape?: number[];
}

/** Imagem posicionada no canvas (arte pré-renderizada, ver scripts/logo-art). */
export interface ArtImage extends Rect {
  /** Caminho em /public. */
  src: string;
}

export interface TextDef {
  id: string;
  /** Nome mostrado no painel de edição. */
  label: string;
  defaultContent: string;
  font: FontKey;
  fontSize: number;
  color: string;
  /** A caixa de texto ocupa de `x` até `x + width`. `y` é o topo da caixa. */
  x: number;
  y: number;
  width: number;
  align?: "left" | "center" | "right";
  rotation?: number;
  stroke?: { color: string; width: number };
  shadow?: { color: string; blur: number; offsetX: number; offsetY: number };
  letterSpacing?: number;
  /** Estica (>1) ou comprime (<1) o texto na horizontal, a partir do centro. */
  scaleX?: number;
  /**
   * Preenchimento em degradê. É usado enquanto a cor do texto for a padrão (`color`);
   * se o usuário escolher outra cor, o texto passa a ter cor sólida.
   */
  gradient?: Extract<Fill, { type: "linear" }>;
  uppercase?: boolean;
  visibleByDefault?: boolean;
  /** Ordem de desenho entre textos e decorações `over` (maior = mais na frente). Padrão: 10. */
  z?: number;
  /**
   * Arte fixa do texto padrão (ex.: logo na fonte original, gerado por `npm run logo-art`).
   * Aparece enquanto o usuário não muda o conteúdo nem a cor; editado, vira texto comum.
   */
  art?: ArtImage;
  /**
   * Texto que segue uma curva (ex.: a faixa "FIVE"): curva quadrática
   * [início x, início y, controle x, controle y, fim x, fim y] em pixels do canvas.
   * O texto fica centralizado na curva e diminui sozinho se não couber nela.
   */
  curve?: [number, number, number, number, number, number];
  /**
   * Curvatura inicial no editor (-100 a 100, ver `bendCurve`), para o texto editado seguir
   * o mesmo arco da arte (ex.: "San Andreas").
   */
  bend?: number;
}

interface DecorationBase {
  id: string;
  /** `under` fica atrás das fotos; `over` fica na frente, junto com os textos. */
  layer: "under" | "over";
  fill: Fill;
  stroke?: { color: string; width: number };
  /** Ordem entre os elementos `over` (maior = mais na frente). Padrão: 0. */
  z?: number;
  /** Só aparece enquanto este texto estiver visível (ex.: a placa atrás de uma palavra). */
  followsText?: string;
}

export interface RectDecoration extends DecorationBase, Rect {
  shape?: "rect";
  cornerRadius?: number;
  rotation?: number;
}

/** Forma livre, útil para letras gigantes como o "V" do GTA V e o "VI". */
export interface PolygonDecoration extends DecorationBase {
  shape: "polygon";
  /** Pontos absolutos no canvas: [x1, y1, x2, y2, ...]. */
  points: number[];
}

/** Arte pronta (ex.: o emblema do V do GTA V). `fill` é ignorado. */
export interface ImageDecoration extends Omit<DecorationBase, "fill" | "stroke">, ArtImage {
  shape: "image";
}

export type DecorationDef = RectDecoration | PolygonDecoration | ImageDecoration;

export interface SlotStyle {
  borderColor: string;
  borderWidth: number;
  cornerRadius: number;
  placeholderFill: string;
  placeholderTextColor: string;
}

/**
 * `classic`: reproduz o layout da capa original do jogo.
 * `inspired`: releitura livre, com as cores e o clima do jogo.
 */
export type TemplateCollection = "classic" | "inspired";

export interface FrameTemplate {
  slug: string;
  collection: TemplateCollection;
  name: string;
  /** Rótulo curto para botões e cards, por exemplo "Vice City". */
  shortName: string;
  year: number;
  /** Cor de destaque usada na interface (cards, botões). */
  accent: string;
  canvas: { width: number; height: number };
  background: Fill;
  /** Arte opcional (PNG/WebP em /public) desenhada por baixo das fotos. */
  backgroundImage?: string;
  /** Arte opcional desenhada por cima das fotos (bordas, logo, textura). */
  overlayImage?: string;
  slotStyle: SlotStyle;
  slots: SlotDef[];
  texts: TextDef[];
  decorations?: DecorationDef[];
  seo: {
    title: string;
    description: string;
    /** Texto longo, exibido na página, que ajuda a ranquear no Google. */
    intro: string;
    keywords: string[];
  };
}
