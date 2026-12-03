"use client";

import Konva from "konva";
import { memo, useMemo } from "react";
import { Group, Image as KonvaImage, Line, Rect, Text } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import type { SlotDef, SlotFilter, SlotStyle } from "@/features/templates/types";
import { UI_ONLY_NAME } from "@/features/export/export-stage";
import { useCartoonImage } from "../../hooks/use-cartoon-image";
import { useHtmlImage } from "../../hooks/use-html-image";
import { getFilteredImage } from "../../lib/filters";
import { fitImage, offsetFromPosition } from "../../lib/geometry";
import type { SlotImage } from "../../store/types";

interface Props {
  slot: SlotDef;
  style: SlotStyle;
  /** Cores do quadro vazio. */
  placeholder: { fill: string; text: string };
  /** Filtro de cor ativo para a foto deste quadro (já considerando o que o usuário desligou). */
  filter: SlotFilter | undefined;
  image: SlotImage | undefined;
  selected: boolean;
  /** Escala da tela, para a borda de seleção ter espessura constante. */
  viewScale: number;
  onSelect: (slotId: string) => void;
  onRequestFile: (slotId: string) => void;
  onMoveImage: (slotId: string, offsetX: number, offsetY: number) => void;
}

const setCursor = (e: KonvaEventObject<MouseEvent>, cursor: string) => {
  const container = e.target.getStage()?.container();
  if (container) container.style.cursor = cursor;
};

function SlotNodeImpl({
  slot,
  style,
  placeholder,
  filter,
  image,
  selected,
  viewScale,
  onSelect,
  onRequestFile,
  onMoveImage,
}: Props) {
  const { width, height } = slot;
  const htmlImage = useHtmlImage(image?.src);
  // Enquanto o desenho é gerado, o quadro mostra a foto original.
  const cartoon = useCartoonImage(htmlImage, Boolean(image?.cartoon));
  const baseImage = cartoon.image ?? htmlImage;
  const shownImage = useMemo(
    () => (baseImage && filter ? getFilteredImage(baseImage, filter) : baseImage),
    [baseImage, filter],
  );
  const box = { width, height };
  const natural = image ? { width: image.naturalWidth, height: image.naturalHeight } : null;
  const fit =
    image && natural ? fitImage(natural, box, image.zoom, image.offsetX, image.offsetY) : null;

  const handleDragMove = (e: KonvaEventObject<DragEvent>) => {
    if (!image || !natural) return;
    const node = e.target;
    const next = offsetFromPosition(natural, box, image.zoom, node.x(), node.y());
    node.position({ x: next.x, y: next.y });
  };

  const handleDragEnd = (e: KonvaEventObject<DragEvent>) => {
    if (!image || !natural) return;
    const next = offsetFromPosition(natural, box, image.zoom, e.target.x(), e.target.y());
    onMoveImage(slot.id, next.offsetX, next.offsetY);
  };

  const handleClick = () => (image ? onSelect(slot.id) : onRequestFile(slot.id));
  // Polígono em coordenadas do próprio quadro (0,0 = canto da caixa).
  const localShape = slot.shape?.map((v, i) => (i % 2 === 0 ? v - slot.x : v - slot.y));
  const selectionWidth = 4 / viewScale;
  const labelSize = Math.max(22, Math.min(width, height) * 0.09);

  return (
    <Group
      x={slot.x + width / 2}
      y={slot.y + height / 2}
      offsetX={width / 2}
      offsetY={height / 2}
      rotation={slot.rotation ?? 0}
      onMouseEnter={(e) => setCursor(e, image ? "move" : "pointer")}
      onMouseLeave={(e) => setCursor(e, "default")}
    >
      <Group
        clipFunc={(ctx) => {
          if (!localShape) {
            Konva.Util.drawRoundedRectPath(ctx, width, height, style.cornerRadius);
            return;
          }
          ctx.beginPath();
          for (let i = 0; i < localShape.length; i += 2) {
            if (i === 0) ctx.moveTo(localShape[i], localShape[i + 1]);
            else ctx.lineTo(localShape[i], localShape[i + 1]);
          }
          ctx.closePath();
        }}
      >
        <Rect
          width={width}
          height={height}
          fill={placeholder.fill}
          onClick={handleClick}
          onTap={handleClick}
        />

        {fit && shownImage ? (
          <KonvaImage
            image={shownImage}
            x={fit.x}
            y={fit.y}
            width={fit.width}
            height={fit.height}
            draggable
            onMouseDown={() => onSelect(slot.id)}
            onTouchStart={() => onSelect(slot.id)}
            onDragMove={handleDragMove}
            onDragEnd={handleDragEnd}
          />
        ) : (
          !image && (
            <Text
              name={UI_ONLY_NAME}
              listening={false}
              width={width}
              height={height}
              align="center"
              verticalAlign="middle"
              text={"+\nAdicionar foto"}
              fontSize={labelSize}
              lineHeight={1.3}
              fill={placeholder.text}
              fontStyle="bold"
            />
          )
        )}
      </Group>

      {cartoon.pending && (
        <Text
          name={UI_ONLY_NAME}
          listening={false}
          width={width}
          height={height}
          align="center"
          verticalAlign="middle"
          text="Desenhando…"
          fontSize={labelSize}
          fill="#ffffff"
          fontStyle="bold"
          shadowColor="#000000"
          shadowBlur={8}
          shadowOpacity={0.9}
        />
      )}

      {style.borderWidth > 0 && (
        <Rect
          listening={false}
          width={width}
          height={height}
          cornerRadius={style.cornerRadius}
          stroke={style.borderColor}
          strokeWidth={style.borderWidth}
        />
      )}

      {selected &&
        (localShape ? (
          <Line
            name={UI_ONLY_NAME}
            listening={false}
            points={localShape}
            closed
            stroke="#facc15"
            strokeWidth={selectionWidth}
            dash={[selectionWidth * 3, selectionWidth * 2]}
          />
        ) : (
          <Rect
            name={UI_ONLY_NAME}
            listening={false}
            width={width}
            height={height}
            cornerRadius={style.cornerRadius}
            stroke="#facc15"
            strokeWidth={selectionWidth}
            dash={[selectionWidth * 3, selectionWidth * 2]}
          />
        ))}
    </Group>
  );
}

export const SlotNode = memo(SlotNodeImpl);
