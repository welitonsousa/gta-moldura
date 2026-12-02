import type { FrameTemplate } from "../../types";
import { artDecoration, CLASSIC_CANVAS, classicSlotStyle, logoLines, panels } from "./shared";

const SLUG = "gta-5";

export const gta5: FrameTemplate = {
  slug: SLUG,
  collection: "classic",
  name: "GTA V",
  shortName: "V",
  year: 2013,
  accent: "#5fbf3f",
  canvas: CLASSIC_CANVAS,
  background: { type: "solid", color: "#000000" },
  slotStyle: classicSlotStyle,
  slots: panels([
    [30, 30, 330, 275],
    [380, 30, 320, 300],
    [715, 30, 335, 295],
    [30, 330, 390, 480],
    [755, 330, 295, 660],
    [325, 815, 425, 215, -2],
    [30, 840, 270, 480],
    [325, 1050, 245, 270],
    [595, 1035, 455, 285, -2],
  ]),
  // O "V" com a faixa "FIVE" é uma arte pronta (scripts/logo-art/assets/gta5-emblem.png).
  decorations: [artDecoration(SLUG, "emblem", 5)],
  texts: logoLines(SLUG),
  seo: {
    title: "Moldura GTA V: sua foto na capa do GTA 5",
    description:
      "Coloque suas fotos na capa do GTA V, com 9 quadros no layout da capa original e o V verde. Grátis, online e privado.",
    intro:
      'A moldura do GTA V segue a capa de 2013: 9 quadros, o logo no centro e o famoso V verde com a faixa "FIVE". Coloque suas fotos e baixe sua capa pronta para postar.',
    keywords: [
      "moldura gta 5",
      "capa gta v",
      "sua foto na capa do gta 5",
      "montagem gta 5",
      "gta 5 instagram",
    ],
  },
};
