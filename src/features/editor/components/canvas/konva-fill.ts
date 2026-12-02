import { gradientPoints } from "@/features/templates/layout";
import type { Fill, Rect } from "@/features/templates/types";

/**
 * Converte um `Fill` da moldura nas props de preenchimento do Konva.
 * `box` é a área do degradê no sistema de coordenadas do próprio nó.
 */
export function konvaFillProps(fill: Fill, box: Rect) {
  if (fill.type === "solid") return { fill: fill.color };
  const { start, end } = gradientPoints(fill.angle, box.width, box.height);
  return {
    fillLinearGradientStartPoint: { x: box.x + start.x, y: box.y + start.y },
    fillLinearGradientEndPoint: { x: box.x + end.x, y: box.y + end.y },
    fillLinearGradientColorStops: fill.stops.flat(),
  };
}
