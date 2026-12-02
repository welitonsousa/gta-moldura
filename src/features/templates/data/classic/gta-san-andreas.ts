import type { FrameTemplate } from "../../types";
import { artText, CLASSIC_CANVAS, classicSlotStyle, logoLines, panels } from "./shared";

const SLUG = "gta-san-andreas";

export const gtaSanAndreas: FrameTemplate = {
  slug: SLUG,
  collection: "classic",
  name: "GTA San Andreas",
  shortName: "San Andreas",
  year: 2004,
  accent: "#e0912f",
  canvas: CLASSIC_CANVAS,
  background: { type: "solid", color: "#000000" },
  slotStyle: classicSlotStyle,
  // Medido pixel a pixel na capa (faixas pretas entre os quadros).
  // O quadro do olho continua por baixo de "auto"/"SanAndreas": é a pele que aparece
  // entre as letras na capa.
  slots: panels([
    [35, 35, 347, 295], // helicóptero
    [400, 35, 392, 223], // bandana
    [800, 35, 246, 225], // placa Grove St
    [760, 290, 286, 232], // bicicleta
    [35, 355, 385, 445], // loira (continua por baixo do logo)
    [420, 538, 626, 268], // olho (continua por baixo do logo)
    [35, 810, 248, 193], // cassino
    [292, 805, 398, 198], // bonde
    [35, 1025, 652, 288], // tiroteio
    [692, 815, 354, 497], // CJ
  ]),
  texts: [
    ...logoLines(SLUG),
    artText(SLUG, "subtitle", {
      label: "Subtítulo",
      content: "San Andreas",
      font: "blackletter",
      stroke: { color: "#000000", width: 9 },
      z: 11,
    }),
  ],
  seo: {
    title: "Moldura GTA San Andreas: sua foto na capa do GTA SA",
    description:
      "Coloque suas fotos na capa do GTA San Andreas, com 10 quadros no layout da capa original. Grátis, online e privado.",
    intro:
      'A moldura do GTA San Andreas segue a capa de 2004: 10 quadros, o logo no centro e o "San Andreas" em letra gótica. Coloque suas fotos, troque o texto e baixe sua capa.',
    keywords: [
      "moldura gta san andreas",
      "capa gta sa",
      "sua foto na capa do gta san andreas",
      "montagem gta sa",
    ],
  },
};
