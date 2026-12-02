import type { FrameTemplate } from "../../types";
import { artText, CLASSIC_CANVAS, classicSlotStyle, logoLines, panels } from "./shared";

const SLUG = "gta-4";

export const gta4: FrameTemplate = {
  slug: SLUG,
  collection: "classic",
  name: "GTA IV",
  shortName: "IV",
  year: 2008,
  accent: "#c9b27c",
  canvas: CLASSIC_CANVAS,
  background: { type: "solid", color: "#000000" },
  slotStyle: classicSlotStyle,
  slots: panels([
    [18, 15, 317, 220],
    [350, 15, 325, 315],
    [695, 15, 365, 285, -1],
    [18, 245, 320, 290],
    [700, 310, 360, 520],
    [18, 545, 325, 485],
    [350, 690, 325, 345, 2],
    [18, 1045, 657, 290],
    [690, 845, 370, 490],
  ]),
  texts: [
    ...logoLines(SLUG),
    artText(SLUG, "subtitle", {
      label: "Subtítulo",
      content: "IV",
      color: "#000000",
      stroke: { color: "#ffffff", width: 6 },
    }),
  ],
  seo: {
    title: "Moldura GTA IV: sua foto na capa do GTA 4",
    description:
      "Coloque suas fotos na capa do GTA IV, com 9 quadros no layout da capa original. Grátis, online e sem enviar suas fotos.",
    intro:
      "A moldura do GTA IV segue a capa de 2008: 9 quadros, o logo no centro e o grande IV. Escolha suas fotos, ajuste o enquadramento e baixe a imagem.",
    keywords: ["moldura gta 4", "capa gta iv", "sua foto na capa do gta 4", "montagem gta iv"],
  },
};
