"use client";

import type Konva from "konva";
import { useCallback, useMemo, type RefObject } from "react";
import { Image as KonvaImage, Layer, Rect, Stage } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { withBasePath } from "@/config/site";
import { overElements, slotPlaceholder, underDecorations } from "@/features/templates/render";
import { frameFonts } from "@/lib/fonts";
import { useFontsReady } from "../../hooks/use-fonts-ready";
import { useHtmlImage } from "../../hooks/use-html-image";
import { resolveTextDef } from "../../lib/text-items";
import { useEditor } from "../../store/editor-context";
import { konvaFillProps } from "./konva-fill";
import { DecorationNode, TextNode } from "./OverlayNodes";
import { SlotNode } from "./SlotNode";

interface Props {
  stageRef: RefObject<Konva.Stage | null>;
  /** Largura disponível na tela, em pixels CSS. */
  displayWidth: number;
  onRequestFile: (slotId: string) => void;
}

const BACKGROUND_NAME = "frame-background";

export function FrameCanvas({ stageRef, displayWidth, onRequestFile }: Props) {
  const template = useEditor((s) => s.template);
  const doc = useEditor((s) => s.doc);
  const selectedSlotId = useEditor((s) => s.selectedSlotId);
  const selectSlot = useEditor((s) => s.selectSlot);
  const updateSlotImage = useEditor((s) => s.updateSlotImage);
  const updateText = useEditor((s) => s.updateText);

  // O usuário pode trocar para qualquer fonte do projeto: todas precisam estar carregadas.
  const fontsReady = useFontsReady(Object.values(frameFonts));
  const textDefs = useMemo(
    () => doc.texts.map((t) => resolveTextDef(template, t)),
    [doc.texts, template],
  );
  const backgroundImage = useHtmlImage(
    template.backgroundImage ? withBasePath(template.backgroundImage) : undefined,
  );
  const overlayImage = useHtmlImage(
    template.overlayImage ? withBasePath(template.overlayImage) : undefined,
  );

  const { width, height } = template.canvas;
  const scale = displayWidth / width;

  const handleMoveImage = useCallback(
    (slotId: string, offsetX: number, offsetY: number) =>
      updateSlotImage(slotId, { offsetX, offsetY }),
    [updateSlotImage],
  );

  const handleMoveText = (textId: string, dx: number, dy: number) => {
    const text = doc.texts.find((t) => t.id === textId);
    if (!text) return;
    // Mantém o texto alcançável: o centro não sai do canvas.
    updateText(textId, {
      x: Math.round(Math.min(width, Math.max(0, text.x + dx))),
      y: Math.round(
        Math.min(height - text.fontSize / 2, Math.max(-text.fontSize / 2, text.y + dy)),
      ),
    });
  };

  const handleStagePointer = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    const target = e.target;
    if (target === target.getStage() || target.name() === BACKGROUND_NAME) selectSlot(null);
  };

  if (displayWidth <= 0) return null;

  return (
    <Stage
      ref={stageRef}
      width={displayWidth}
      height={height * scale}
      scaleX={scale}
      scaleY={scale}
      onMouseDown={handleStagePointer}
      onTouchStart={handleStagePointer}
    >
      <Layer>
        <Rect
          name={BACKGROUND_NAME}
          width={width}
          height={height}
          {...konvaFillProps(template.background, { x: 0, y: 0, width, height })}
        />
        {backgroundImage && (
          <KonvaImage image={backgroundImage} width={width} height={height} listening={false} />
        )}
        {underDecorations(template).map((d) => (
          <DecorationNode key={d.id} def={d} />
        ))}

        {template.slots.map((slot) => (
          <SlotNode
            key={slot.id}
            slot={slot}
            style={template.slotStyle}
            placeholder={slotPlaceholder(template, slot)}
            filter={doc.filtersEnabled && !doc.slots[slot.id]?.filterOff ? slot.filter : undefined}
            image={doc.slots[slot.id]}
            selected={selectedSlotId === slot.id}
            viewScale={scale}
            onSelect={selectSlot}
            onRequestFile={onRequestFile}
            onMoveImage={handleMoveImage}
          />
        ))}

        {overlayImage && (
          <KonvaImage image={overlayImage} width={width} height={height} listening={false} />
        )}

        {overElements(template, textDefs).map((el) => {
          if (el.kind === "decoration") {
            // Some junto com o texto da capa a que pertence (oculto ou removido).
            const linked = el.def.followsText;
            if (linked && !doc.texts.some((t) => t.templateId === linked && t.visible)) {
              return null;
            }
            return <DecorationNode key={el.def.id} def={el.def} />;
          }
          const state = doc.texts.find((t) => t.id === el.def.id);
          if (!state?.visible) return null;
          // A chave muda quando as fontes carregam, para medir o texto com a fonte certa.
          return (
            <TextNode
              key={`${el.def.id}-${fontsReady}`}
              def={el.def}
              state={state}
              onMove={(dx, dy) => handleMoveText(state.id, dx, dy)}
            />
          );
        })}
      </Layer>
    </Stage>
  );
}
