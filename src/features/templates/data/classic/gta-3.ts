import type { FrameTemplate } from "../../types";
import { artText, CLASSIC_CANVAS, classicSlotStyle, logoLines, panels, tritone } from "./shared";

const SLUG = "gta-3";

/** Tons de cada quadro da capa do GTA III (sombra, meio-tom, luz). */
const RED = tritone("#2a0806", "#d0261b", "#f6e4dc");
const GREEN = tritone("#1f3a2e", "#86b89f", "#d6ecdf");
const RED_ORANGE = tritone("#3b0d06", "#de4a26", "#f7b796");
const BLUE = tritone("#24405e", "#8eb0d8", "#dbe7f6");
const SALMON = tritone("#5c120d", "#d64538", "#f6d6c4");
const CREAM = tritone("#3a170d", "#d7704d", "#fbe9d6");
const TERRACOTTA = tritone("#45160f", "#d36a52", "#f4c6ae");
const CRIMSON = tritone("#4d0a08", "#e0322a", "#f48c72");

export const gta3: FrameTemplate = {
  slug: SLUG,
  collection: "classic",
  name: "GTA III",
  shortName: "III",
  year: 2001,
  accent: "#e23b2e",
  canvas: CLASSIC_CANVAS,
  background: { type: "solid", color: "#000000" },
  slotStyle: classicSlotStyle,
  // Os quadros do centro continuam por baixo do logo, como na capa.
  slots: panels([
    [35, 35, 365, 270, 0, RED],
    [428, 40, 300, 375, 0, GREEN],
    [752, 40, 283, 250, 0, RED_ORANGE],
    [40, 325, 440, 295, 0, BLUE],
    [640, 300, 400, 330, 0, SALMON],
    [40, 655, 350, 320, 0, CREAM],
    [420, 600, 332, 385, 0, BLUE],
    [775, 650, 260, 340, 0, TERRACOTTA],
    [55, 1000, 345, 300, -1, GREEN],
    [428, 1005, 307, 295, 0, CRIMSON],
    [750, 1005, 285, 300, 0, RED],
  ]),
  texts: [...logoLines(SLUG), artText(SLUG, "subtitle", { label: "Subtítulo", content: "III" })],
  seo: {
    title: "Moldura GTA III: sua foto na capa do GTA 3",
    description:
      "Coloque suas fotos na capa do GTA III, com 11 quadros e os filtros de cor da capa original. Grátis, online e privado.",
    intro:
      "A moldura do GTA III segue a capa de 2001: 11 quadros sobre fundo preto, o logo no centro e o filtro de cor que pinta cada quadro em tons de vermelho, verde e azul, como na arte original. Coloque suas fotos e baixe a imagem pronta.",
    keywords: ["moldura gta 3", "capa gta iii", "sua foto na capa do gta 3", "montagem gta 3"],
  },
};
