import { baselineOffset } from "@/lib/font-metrics";
import { frameFonts } from "@/lib/fonts";
import { gradientPoints } from "../layout";
import { withBasePath } from "@/config/site";
import {
  curvePath,
  decorationBounds,
  overElements,
  slotPlaceholder,
  underDecorations,
} from "../render";
import { formatText } from "../text";
import type { ArtImage, DecorationDef, Fill, FrameTemplate, Rect, TextDef } from "../types";

interface Props {
  template: FrameTemplate;
  className?: string;
}

interface GradientDef {
  id: string;
  fill: Extract<Fill, { type: "linear" }>;
  box: Rect;
}

/**
 * Prévia estática da moldura em SVG, renderizada no servidor.
 * Usa a mesma configuração e as mesmas regras de camada do editor.
 */
export function TemplatePreview({ template, className }: Props) {
  const { width, height } = template.canvas;
  const { slotStyle } = template;
  const prefix = `tpl-${template.slug}`;
  const gradients: GradientDef[] = [];

  /** Registra um degradê (se houver) e devolve o valor para `fill`. */
  const paint = (fill: Fill, id: string, box: Rect): string => {
    if (fill.type === "solid") return fill.color;
    gradients.push({ id: `${prefix}-${id}`, fill, box });
    return `url(#${prefix}-${id})`;
  };

  const renderArt = (key: string, art: ArtImage) => (
    <image
      key={key}
      href={withBasePath(art.src)}
      x={art.x}
      y={art.y}
      width={art.width}
      height={art.height}
      preserveAspectRatio="none"
    />
  );

  const renderDecoration = (d: DecorationDef) => {
    if (d.shape === "image") return renderArt(d.id, d);
    const fill = paint(d.fill, d.id, decorationBounds(d));
    const stroke = d.stroke
      ? {
          stroke: d.stroke.color,
          strokeWidth: d.stroke.width,
          strokeLinejoin: "round" as const,
          paintOrder: "stroke",
        }
      : {};
    if (d.shape === "polygon") {
      return <polygon key={d.id} points={d.points.join(" ")} fill={fill} {...stroke} />;
    }
    return (
      <rect
        key={d.id}
        x={d.x}
        y={d.y}
        width={d.width}
        height={d.height}
        rx={d.cornerRadius}
        fill={fill}
        transform={d.rotation ? `rotate(${d.rotation} ${d.x} ${d.y})` : undefined}
        {...stroke}
      />
    );
  };

  const renderText = (t: TextDef) => {
    if (t.visibleByDefault === false) return null;
    if (t.art) return renderArt(t.id, t.art);
    if (t.curve) {
      const pathId = `${prefix}-${t.id}-curve`;
      return (
        <g key={t.id}>
          <path id={pathId} d={curvePath(t.curve)} fill="none" />
          <text
            fontFamily={frameFonts[t.font]}
            fontSize={t.fontSize}
            letterSpacing={t.letterSpacing}
            fill={t.color}
            dominantBaseline="central"
          >
            <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
              {formatText(t, t.defaultContent)}
            </textPath>
          </text>
        </g>
      );
    }
    const align = t.align ?? "center";
    const cx = t.x + t.width / 2;
    const anchorX = align === "left" ? t.x : align === "right" ? t.x + t.width : cx;
    const fill = t.gradient
      ? paint(t.gradient, t.id, { x: t.x, y: t.y, width: t.width, height: t.fontSize })
      : t.color;
    const transforms = [
      t.rotation ? `rotate(${t.rotation} ${cx} ${t.y})` : "",
      t.scaleX && t.scaleX !== 1
        ? `translate(${cx} 0) scale(${t.scaleX} 1) translate(${-cx} 0)`
        : "",
    ].filter(Boolean);
    return (
      <text
        key={t.id}
        x={anchorX}
        y={t.y + baselineOffset(t.font, t.fontSize)}
        textAnchor={align === "left" ? "start" : align === "right" ? "end" : "middle"}
        fontFamily={frameFonts[t.font]}
        fontSize={t.fontSize}
        letterSpacing={t.letterSpacing}
        fill={fill}
        stroke={t.stroke?.color}
        strokeWidth={t.stroke ? t.stroke.width * 2 : undefined}
        paintOrder="stroke"
        strokeLinejoin="round"
        transform={transforms.length ? transforms.join(" ") : undefined}
      >
        {formatText(t, t.defaultContent)}
      </text>
    );
  };

  // Desenha primeiro (para registrar os degradês), depois monta o <defs>.
  const background = (
    <rect
      width={width}
      height={height}
      fill={paint(template.background, "bg", { x: 0, y: 0, width, height })}
    />
  );
  const under = underDecorations(template).map(renderDecoration);
  const slots = template.slots.map((slot) => {
    const fill = slotPlaceholder(template, slot).fill;
    if (slot.shape) {
      return <polygon key={slot.id} points={slot.shape.join(" ")} fill={fill} />;
    }
    const cx = slot.x + slot.width / 2;
    const cy = slot.y + slot.height / 2;
    return (
      <rect
        key={slot.id}
        x={slot.x}
        y={slot.y}
        width={slot.width}
        height={slot.height}
        rx={slotStyle.cornerRadius}
        fill={fill}
        stroke={slotStyle.borderWidth > 0 ? slotStyle.borderColor : undefined}
        strokeWidth={slotStyle.borderWidth}
        transform={slot.rotation ? `rotate(${slot.rotation} ${cx} ${cy})` : undefined}
      />
    );
  });
  const over = overElements(template).map((el) =>
    el.kind === "decoration" ? renderDecoration(el.def) : renderText(el.def),
  );

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label={`Prévia da moldura ${template.name}`}
    >
      <defs>
        {gradients.map(({ id, fill, box }) => {
          const { start, end } = gradientPoints(fill.angle, box.width, box.height);
          return (
            <linearGradient
              key={id}
              id={id}
              gradientUnits="userSpaceOnUse"
              x1={box.x + start.x}
              y1={box.y + start.y}
              x2={box.x + end.x}
              y2={box.y + end.y}
            >
              {fill.stops.map(([offset, color]) => (
                <stop key={offset} offset={offset} stopColor={color} />
              ))}
            </linearGradient>
          );
        })}
      </defs>
      {background}
      {under}
      {slots}
      {over}
    </svg>
  );
}
