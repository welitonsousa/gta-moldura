import type { FrameTemplate } from "../../types";
import { CLASSIC_CANVAS, classicSlotStyle, logoLines, panels } from "./shared";

const SLUG = "gta-vice-city";

export const gtaViceCity: FrameTemplate = {
  slug: SLUG,
  collection: "classic",
  name: "GTA Vice City",
  shortName: "Vice City",
  year: 2002,
  accent: "#ff4fa8",
  canvas: CLASSIC_CANVAS,
  background: { type: "solid", color: "#000000" },
  slotStyle: classicSlotStyle,
  slots: panels([
    [35, 35, 300, 420],
    [370, 35, 170, 200],
    [545, 35, 190, 385],
    [775, 35, 270, 305, 2],
    [780, 350, 265, 210],
    [35, 460, 385, 260],
    [700, 565, 345, 140, -3],
    [35, 730, 295, 290],
    [760, 715, 285, 595],
    [35, 1030, 290, 280],
    [340, 720, 405, 590],
  ]),
  texts: [
    ...logoLines(SLUG),
    {
      // Sem fonte original disponível: cursiva gratuita parecida, em neon rosa.
      id: "subtitle",
      label: "Subtítulo",
      defaultContent: "vice city",
      font: "script",
      fontSize: 235,
      color: "#ffffff",
      x: 92,
      y: 662,
      width: 900,
      align: "center",
      rotation: -12,
      stroke: { color: "#f45fb2", width: 9 },
      shadow: { color: "#ff4fa8", blur: 18, offsetX: 0, offsetY: 0 },
      z: 11,
    },
  ],
  seo: {
    title: "Moldura GTA Vice City: sua foto na capa do Vice City",
    description:
      "Coloque suas fotos na capa do GTA Vice City, com o layout da capa original e o título em neon. Grátis, online e privado.",
    intro:
      'A moldura do GTA Vice City segue a capa de 2002: 11 quadros, o logo no centro e o "vice city" em letra cursiva neon. Escolha suas fotos, ajuste cada quadro e baixe a montagem.',
    keywords: [
      "moldura gta vice city",
      "capa vice city",
      "sua foto na capa do vice city",
      "montagem gta vice city",
    ],
  },
};
