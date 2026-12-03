import { baselineOffset, fontAscender } from "@/lib/font-metrics";
import type {
  ArtImage,
  FontKey,
  ImageDecoration,
  SlotDef,
  SlotFilter,
  SlotStyle,
  TextDef,
} from "../../types";
import logoArt from "./logo-art.json";

/**
 * Peças comuns às molduras no layout das capas originais.
 * As medidas foram tiradas das capas e convertidas para o canvas da moldura (1080 de largura).
 * O logo vem de `logo-art.json`, gerado por `npm run logo-art` (veja o README).
 */

export const CLASSIC_CANVAS = { width: 1080, height: 1350 };

export const classicSlotStyle: SlotStyle = {
  borderColor: "#000000",
  borderWidth: 0,
  cornerRadius: 0,
  placeholderFill: "#2a2a2a",
  placeholderTextColor: "#9a9a9a",
};

type SlotTuple = [
  x: number,
  y: number,
  width: number,
  height: number,
  rotation?: number,
  filter?: SlotFilter,
];

/** Quadro em forma de polígono (cantos medidos na capa), com filtro opcional. */
interface PolygonPanel {
  points: number[];
  filter?: SlotFilter;
}

type PanelInput = SlotTuple | PolygonPanel;

/** Converte um quadro em polígono para a caixa que o envolve + o formato. */
function polygonToTuple({ points, filter }: PolygonPanel): [SlotTuple, number[]] {
  const xs = points.filter((_, i) => i % 2 === 0);
  const ys = points.filter((_, i) => i % 2 === 1);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return [[x, y, Math.max(...xs) - x, Math.max(...ys) - y, 0, filter], points];
}

/** Quadros cujo topo difere menos que isso contam como "mesma linha" na ordenação. */
const ROW_TOLERANCE = 60;

/**
 * Cria os espaços de foto a partir de [x, y, largura, altura, rotação?, filtro?]
 * ou de `{ points }` (polígono, para quadros com bordas inclinadas).
 * Os quadros perto do logo podem continuar por baixo dele (como na capa original),
 * para a foto aparecer entre as letras em vez de um fundo preto.
 * Numera em ordem de leitura, que é a ordem em que "Adicionar fotos" preenche.
 */
export function panels(list: PanelInput[]): SlotDef[] {
  const normalized = list.map((p): [SlotTuple, number[] | undefined] =>
    Array.isArray(p) ? [p, undefined] : polygonToTuple(p),
  );
  const sorted = normalized.sort(([a], [b]) =>
    Math.abs(a[1] - b[1]) < ROW_TOLERANCE ? a[0] - b[0] : a[1] - b[1],
  );
  return sorted.map(([[x, y, width, height, rotation, filter], shape], i) => ({
    id: `slot-${i + 1}`,
    x,
    y,
    width,
    height,
    ...(rotation ? { rotation } : {}),
    ...(filter ? { filter } : {}),
    ...(shape ? { shape } : {}),
  }));
}

/** Filtro de 3 tons "chapado" (4 degraus), como os quadros ilustrados do GTA III. */
export function tritone(shadow: string, mid: string, highlight: string): SlotFilter {
  return { type: "tritone", shadow, mid, highlight, levels: 4 };
}

interface ArtEntry extends ArtImage {
  inkLeft?: number;
  inkRight?: number;
  inkTop?: number;
  baseline?: number;
  /** Esticamento horizontal usado na arte (ex.: "SanAndreas" comprimido). */
  scaleX?: number;
}

const manifest = logoArt as Record<string, Record<string, ArtEntry>>;

/** Arte gerada de uma peça do logo. Falha cedo (no build/teste) se não existir. */
export function artOf(slug: string, id: string): ArtEntry {
  const entry = manifest[slug]?.[id];
  if (!entry) throw new Error(`Arte do logo não encontrada: ${slug}/${id}. Rode npm run logo-art.`);
  return entry;
}

const toArtImage = ({ src, x, y, width, height }: ArtEntry): ArtImage => ({
  src,
  x,
  y,
  width,
  height,
});

interface ArtTextOptions {
  label: string;
  content: string;
  /** Fonte gratuita usada quando o usuário edita o texto. */
  font?: FontKey;
  color?: string;
  stroke?: { color: string; width: number };
  shadow?: TextDef["shadow"];
  z?: number;
  /**
   * Para arte em arco, a altura da arte inclui a curva: informe o tamanho e o topo do
   * texto substituto (e a curvatura inicial) diretamente.
   */
  fontSize?: number;
  y?: number;
  bend?: number;
}

const LOGO_BOX_WIDTH = 900;

/**
 * Texto com arte fixa (logo na fonte original). Enquanto não for editado, mostra a imagem;
 * editado, vira texto com fonte gratuita no mesmo lugar e na mesma altura das letras.
 */
export function artText(slug: string, id: string, options: ArtTextOptions): TextDef {
  const art = artOf(slug, id);
  const { inkLeft, inkRight, inkTop, baseline } = art;
  if ([inkLeft, inkRight, inkTop, baseline].some((v) => v === undefined)) {
    throw new Error(`Arte ${slug}/${id} sem medidas de texto.`);
  }
  const font = options.font ?? "logo";
  // Mesma altura de letra alta (topo até a base) da arte original.
  const fontSize = options.fontSize ?? Math.round((baseline! - inkTop!) / fontAscender[font]);
  const cx = (inkLeft! + inkRight!) / 2;
  return {
    id,
    label: options.label,
    defaultContent: options.content,
    font,
    fontSize,
    color: options.color ?? "#ffffff",
    x: cx - LOGO_BOX_WIDTH / 2,
    y: options.y ?? Math.round(baseline! - baselineOffset(font, fontSize)),
    width: LOGO_BOX_WIDTH,
    align: "center",
    stroke: options.stroke ?? { color: "#000000", width: 12 },
    art: toArtImage(art),
    ...(art.scaleX ? { scaleX: art.scaleX } : {}),
    ...(options.z !== undefined ? { z: options.z } : {}),
    ...(options.shadow ? { shadow: options.shadow } : {}),
    ...(options.bend !== undefined ? { bend: options.bend } : {}),
  };
}

/** As três linhas do logo: "grand", "theft", "auto". */
export function logoLines(slug: string, style?: Pick<ArtTextOptions, "stroke">): TextDef[] {
  return [
    artText(slug, "grand", { label: "Linha 1", content: "grand", ...style }),
    artText(slug, "theft", { label: "Linha 2", content: "theft", ...style }),
    artText(slug, "auto", { label: "Linha 3", content: "auto", ...style }),
  ];
}

/** Arte pronta que não é texto editável (ex.: o emblema do V). */
export function artDecoration(slug: string, id: string, z: number): ImageDecoration {
  return { id, layer: "over", shape: "image", z, ...toArtImage(artOf(slug, id)) };
}
