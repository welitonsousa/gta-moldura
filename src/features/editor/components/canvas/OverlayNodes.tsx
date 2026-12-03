"use client";

import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { useMemo } from "react";
import { Image as KonvaImage, Line, Rect, Text, TextPath } from "react-konva";
import { withBasePath } from "@/config/site";
import {
  CURVE_TEXT_FILL,
  curveLength,
  curvePath,
  decorationBounds,
  textUsesArt,
  textUsesGradient,
} from "@/features/templates/render";
import { formatText } from "@/features/templates/text";
import type { ArtImage, DecorationDef, TextDef } from "@/features/templates/types";
import { frameFonts } from "@/lib/fonts";
import { useHtmlImage } from "../../hooks/use-html-image";
import { bendCurve, curvePointAt, type Curve } from "../../lib/text-items";
import type { TextState } from "../../store/types";
import { konvaFillProps } from "./konva-fill";

/** Recebe o deslocamento (em pixels do canvas) quando o usuário solta o texto arrastado. */
export type MoveHandler = (dx: number, dy: number) => void;

/**
 * Props para arrastar um nó. O Konva move o nó durante o arraste; ao soltar, o
 * deslocamento vai para o estado, que redesenha o nó já no lugar novo.
 */
function dragProps(onMove?: MoveHandler) {
  if (!onMove) return { listening: false };
  let start = { x: 0, y: 0 };
  const setCursor = (e: KonvaEventObject<MouseEvent>, cursor: string) => {
    const container = e.target.getStage()?.container();
    if (container) container.style.cursor = cursor;
  };
  return {
    listening: true,
    draggable: true,
    onMouseEnter: (e: KonvaEventObject<MouseEvent>) => setCursor(e, "move"),
    onMouseLeave: (e: KonvaEventObject<MouseEvent>) => setCursor(e, ""),
    onDragStart: (e: KonvaEventObject<DragEvent>) => {
      start = e.target.position();
    },
    onDragEnd: (e: KonvaEventObject<DragEvent>) => {
      const { x, y } = e.target.position();
      // Volta ao lugar de antes: quem posiciona é o estado (que pode limitar o movimento).
      e.target.position(start);
      onMove(x - start.x, y - start.y);
    },
  };
}

/** Imagem de arte posicionada no canvas, com escala opcional em torno do centro. */
function ArtNode({
  art,
  scale = 1,
  onMove,
}: {
  art: ArtImage;
  scale?: number;
  onMove?: MoveHandler;
}) {
  const image = useHtmlImage(withBasePath(art.src));
  if (!image) return null;
  return (
    <KonvaImage
      {...dragProps(onMove)}
      image={image}
      x={art.x + art.width / 2}
      y={art.y + art.height / 2}
      offsetX={art.width / 2}
      offsetY={art.height / 2}
      width={art.width}
      height={art.height}
      scaleX={scale}
      scaleY={scale}
    />
  );
}

/** Largura (em pixels da imagem) das faixas usadas para entortar a arte no arco. */
const WARP_STRIP_PX = 4;
const WARP_OVERLAP_PX = 2;

/** Bounds aproximados de uma curva com uma altura em volta (para a área de clique). */
function curveBounds(curve: Curve, height: number) {
  const xs = [curve[0], curve[2], curve[4]];
  const ys = [curve[1], (curve[1] + curve[3]) / 2, curve[5]];
  const x = Math.min(...xs);
  const y = Math.min(...ys) - height / 2;
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - Math.min(...ys) + height };
}

/**
 * Entorta a arte ao longo do arco, numa imagem à parte, na resolução da própria arte:
 * a imagem é fatiada em faixas verticais e cada faixa vai para o seu ponto do arco,
 * girada pela tangente. Devolve também onde fica o centro da arte nessa imagem.
 */
function warpImage(image: HTMLImageElement, bend: number) {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const curve = bendCurve(0, 0, width, bend);
  const bounds = curveBounds(curve, height);
  // Margem para as pontas das faixas giradas, que passam um pouco da curva.
  const pad = Math.ceil(height / 4) + 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(bounds.width) + pad * 2;
  canvas.height = Math.ceil(bounds.height) + pad * 2;
  const ctx = canvas.getContext("2d");
  // Centro da arte (0, 0 da curva) dentro da imagem nova.
  const origin = { x: canvas.width / 2, y: pad - bounds.y };
  if (!ctx) return { canvas, origin };
  ctx.translate(origin.x, origin.y);
  for (let sx = 0; sx < width; sx += WARP_STRIP_PX) {
    // Cada faixa invade um pouco a seguinte (na origem e no destino, na mesma
    // proporção): sem frestas nas emendas.
    const sw = Math.min(WARP_STRIP_PX + WARP_OVERLAP_PX, width - sx);
    const a = curvePointAt(curve, sx / width);
    const b = curvePointAt(curve, Math.min(1, (sx + WARP_STRIP_PX) / width));
    const step = Math.hypot(b.x - a.x, b.y - a.y);
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.angle);
    ctx.drawImage(image, sx, 0, sw, height, 0, -height / 2, (step * sw) / WARP_STRIP_PX, height);
    ctx.restore();
  }
  return { canvas, origin };
}

/** Arte do logo curvada: o logo original curva sem trocar de fonte. */
function WarpedArtNode({
  art,
  scale,
  bend,
  onMove,
}: {
  art: ArtImage;
  scale: number;
  bend: number;
  onMove?: MoveHandler;
}) {
  const image = useHtmlImage(withBasePath(art.src));
  const warped = useMemo(() => (image ? warpImage(image, bend) : null), [image, bend]);
  if (!image || !warped) return null;
  // A arte é gerada em resolução maior que a do canvas (ver scripts/logo-art).
  const ratio = (art.width / image.naturalWidth) * scale;

  return (
    <KonvaImage
      {...dragProps(onMove)}
      image={warped.canvas}
      x={art.x + art.width / 2}
      y={art.y + art.height / 2}
      offsetX={warped.origin.x}
      offsetY={warped.origin.y}
      width={warped.canvas.width}
      height={warped.canvas.height}
      scaleX={ratio}
      scaleY={ratio}
    />
  );
}

/**
 * Texto curvado pelo usuário: segue um arco centrado no meio da linha do texto.
 * A largura da corda é a do texto reto, então o texto ocupa o mesmo espaço.
 */
function BentTextNode({
  def,
  state,
  onMove,
}: {
  def: TextDef;
  state: TextState;
  onMove?: MoveHandler;
}) {
  const text = formatText(def, state.content);
  const family = frameFonts[def.font];
  const spacing = def.letterSpacing ?? 0;
  const textWidth = measureTextWidth(text, family, state.fontSize, spacing);
  // O arco é um pouco mais comprido que a corda: sobra margem para o texto não cortar.
  const centerX = def.x + def.width / 2;
  // Compressão horizontal (scaleX) aplicada ao nó todo, a partir do centro do texto.
  const scaleX = def.scaleX ?? 1;
  const curve = bendCurve(centerX, def.y + state.fontSize / 2, textWidth * 1.04, state.curve);
  const bounds = curveBounds(curve, state.fontSize);
  const fill =
    textUsesGradient(def, state.color) && def.gradient
      ? konvaFillProps(def.gradient, bounds)
      : { fill: state.color };

  return (
    <TextPath
      {...dragProps(onMove)}
      x={centerX}
      offsetX={centerX}
      scaleX={scaleX}
      data={curvePath(curve)}
      text={text}
      align="center"
      textBaseline="middle"
      fontFamily={family}
      fontSize={state.fontSize}
      letterSpacing={spacing}
      stroke={def.stroke?.color}
      strokeWidth={def.stroke ? def.stroke.width * 2 : 0}
      fillAfterStrokeEnabled
      lineJoin="round"
      shadowColor={def.shadow?.color}
      shadowBlur={def.shadow?.blur ?? 0}
      shadowOffsetX={def.shadow?.offsetX ?? 0}
      shadowOffsetY={def.shadow?.offsetY ?? 0}
      shadowEnabled={Boolean(def.shadow)}
      {...fill}
    />
  );
}

export function DecorationNode({ def }: { def: DecorationDef }) {
  if (def.shape === "image") return <ArtNode art={def} />;

  const stroke = def.stroke
    ? { stroke: def.stroke.color, strokeWidth: def.stroke.width, lineJoin: "round" as const }
    : {};

  if (def.shape === "polygon") {
    // Pontos absolutos com o nó na origem: o degradê usa a caixa do polígono.
    return (
      <Line
        listening={false}
        points={def.points}
        closed
        fillAfterStrokeEnabled
        {...stroke}
        {...konvaFillProps(def.fill, decorationBounds(def))}
      />
    );
  }

  return (
    <Rect
      listening={false}
      x={def.x}
      y={def.y}
      width={def.width}
      height={def.height}
      rotation={def.rotation ?? 0}
      cornerRadius={def.cornerRadius ?? 0}
      {...stroke}
      {...konvaFillProps(def.fill, { x: 0, y: 0, width: def.width, height: def.height })}
    />
  );
}

/**
 * Com `wrap="none"`, o Konva corta o que passa da largura da caixa. Textos centralizados
 * ganham uma caixa bem larga (o centro continua no mesmo lugar), então nunca são cortados,
 * mesmo comprimidos com scaleX ou com um texto longo digitado pelo usuário.
 */
const CENTERED_BOX_WIDTH = 4000;

let measureCtx: CanvasRenderingContext2D | null = null;

/** Largura do texto numa fonte/tamanho, para encaixar o texto na curva. */
function measureTextWidth(text: string, font: string, size: number, letterSpacing: number) {
  measureCtx ??= document.createElement("canvas").getContext("2d");
  if (!measureCtx) return 0;
  measureCtx.font = `${size}px ${font}`;
  return measureCtx.measureText(text).width + letterSpacing * Math.max(0, text.length - 1);
}

/** Texto ao longo de uma curva (ex.: faixa "FIVE"), que diminui se não couber. */
function CurvedTextNode({
  def,
  state,
  curve,
  onMove,
}: {
  def: TextDef;
  state: TextState;
  curve: NonNullable<TextDef["curve"]>;
  onMove?: MoveHandler;
}) {
  const text = formatText(def, state.content);
  const family = frameFonts[def.font];
  const spacing = def.letterSpacing ?? 0;
  const available = curveLength(curve) * CURVE_TEXT_FILL;
  const width = measureTextWidth(text, family, state.fontSize, spacing);
  const fontSize = width > available ? state.fontSize * (available / width) : state.fontSize;

  return (
    <TextPath
      {...dragProps(onMove)}
      data={curvePath(curve)}
      text={text}
      align="center"
      textBaseline="middle"
      fontFamily={family}
      fontSize={fontSize}
      letterSpacing={spacing * (fontSize / state.fontSize)}
      fill={state.color}
      stroke={def.stroke?.color}
      strokeWidth={def.stroke ? def.stroke.width * 2 : 0}
      fillAfterStrokeEnabled
    />
  );
}

/** Área de clique só sobre as letras: a caixa larga do texto não pode cobrir os quadros. */
function textHitFunc(context: Konva.Context, shape: Konva.Shape) {
  const text = shape as Konva.Text;
  const width = text.getTextWidth();
  const align = text.align();
  const x =
    align === "center" ? (text.width() - width) / 2 : align === "right" ? text.width() - width : 0;
  context.beginPath();
  context.rect(x, 0, width, text.height());
  context.closePath();
  context.fillStrokeShape(shape);
}

/**
 * `def` já vem resolvido (fonte e posição do usuário). Com `onMove`, o texto pode ser
 * arrastado no canvas.
 */
export function TextNode({
  def,
  state,
  onMove,
}: {
  def: TextDef;
  state: TextState;
  onMove?: MoveHandler;
}) {
  if (def.curve)
    return <CurvedTextNode def={def} state={state} curve={def.curve} onMove={onMove} />;

  // Texto padrão com arte pronta (logo na fonte original): mostra a imagem.
  // O slider de tamanho continua funcionando, escalando a arte.
  if (def.art && textUsesArt(def, state.content, state.color)) {
    const scale = state.fontSize / def.fontSize;
    // A arte já pode vir curvada (ex.: "SanAndreas"): entorta só a diferença.
    const extraBend = state.curve - (def.bend ?? 0);
    return extraBend === 0 ? (
      <ArtNode art={def.art} scale={scale} onMove={onMove} />
    ) : (
      <WarpedArtNode art={def.art} scale={scale} bend={extraBend} onMove={onMove} />
    );
  }

  if (state.curve !== 0) return <BentTextNode def={def} state={state} onMove={onMove} />;

  const scaleX = def.scaleX ?? 1;
  const align = def.align ?? "center";
  const boxWidth = align === "center" ? CENTERED_BOX_WIDTH : def.width / scaleX;
  const fill =
    textUsesGradient(def, state.color) && def.gradient
      ? konvaFillProps(def.gradient, {
          x: (boxWidth - def.width / scaleX) / 2,
          y: 0,
          width: def.width / scaleX,
          height: state.fontSize,
        })
      : { fill: state.color };

  return (
    <Text
      {...dragProps(onMove)}
      hitFunc={textHitFunc}
      text={formatText(def, state.content)}
      // Posicionado pelo centro, para o scaleX esticar igualmente para os dois lados.
      x={def.x + def.width / 2}
      y={def.y}
      offsetX={boxWidth / 2}
      scaleX={scaleX}
      width={boxWidth}
      wrap="none"
      align={align}
      rotation={def.rotation ?? 0}
      fontFamily={frameFonts[def.font]}
      fontSize={state.fontSize}
      lineHeight={1}
      letterSpacing={def.letterSpacing ?? 0}
      stroke={def.stroke?.color}
      strokeWidth={def.stroke ? def.stroke.width * 2 : 0}
      fillAfterStrokeEnabled
      lineJoin="round"
      shadowColor={def.shadow?.color}
      shadowBlur={def.shadow?.blur ?? 0}
      shadowOffsetX={def.shadow?.offsetX ?? 0}
      shadowOffsetY={def.shadow?.offsetY ?? 0}
      shadowEnabled={Boolean(def.shadow)}
      {...fill}
    />
  );
}
