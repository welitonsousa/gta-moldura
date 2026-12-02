"use client";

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
import type { TextState } from "../../store/types";
import { konvaFillProps } from "./konva-fill";

/** Imagem de arte posicionada no canvas, com escala opcional em torno do centro. */
function ArtNode({ art, scale = 1 }: { art: ArtImage; scale?: number }) {
  const image = useHtmlImage(withBasePath(art.src));
  if (!image) return null;
  return (
    <KonvaImage
      listening={false}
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
}: {
  def: TextDef;
  state: TextState;
  curve: NonNullable<TextDef["curve"]>;
}) {
  const text = formatText(def, state.content);
  const family = frameFonts[def.font];
  const spacing = def.letterSpacing ?? 0;
  const available = curveLength(curve) * CURVE_TEXT_FILL;
  const width = measureTextWidth(text, family, state.fontSize, spacing);
  const fontSize = width > available ? state.fontSize * (available / width) : state.fontSize;

  return (
    <TextPath
      listening={false}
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

export function TextNode({ def, state }: { def: TextDef; state: TextState }) {
  if (def.curve) return <CurvedTextNode def={def} state={state} curve={def.curve} />;

  // Texto padrão com arte pronta (logo na fonte original): mostra a imagem.
  // O slider de tamanho continua funcionando, escalando a arte.
  if (def.art && textUsesArt(def, state.content, state.color)) {
    return <ArtNode art={def.art} scale={state.fontSize / def.fontSize} />;
  }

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
      listening={false}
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
