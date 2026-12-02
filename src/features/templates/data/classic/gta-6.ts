import type { FrameTemplate } from "../../types";
import { artDecoration, classicSlotStyle, logoLines, panels } from "./shared";

const SLUG = "gta-6";

export const gta6: FrameTemplate = {
  slug: SLUG,
  collection: "classic",
  name: "GTA VI",
  shortName: "VI",
  year: 2026,
  accent: "#ff6a9a",
  // Proporção da arte da capa (PS5), sem a faixa da loja.
  canvas: { width: 1080, height: 1118 },
  background: { type: "solid", color: "#1b0a2a" },
  slotStyle: { ...classicSlotStyle, placeholderFill: "#3a2550", placeholderTextColor: "#c9b4e0" },
  // Quadriláteros com os cantos medidos na capa (várias bordas são inclinadas).
  // Os quadros em volta do "VI" continuam por baixo dele: o casal desce até o jacaré e
  // aparece entre as hastes do V e entre o V e o I, como na capa.
  slots: panels([
    { points: [10, 28, 302, 28, 302, 301, 10, 321] }, // helicóptero
    { points: [320, 28, 752, 28, 752, 628, 372, 628, 372, 318, 320, 318] }, // casal
    { points: [770, 28, 1070, 28, 1070, 358, 770, 352] }, // moto
    { points: [10, 345, 355, 333, 355, 768, 10, 784] }, // mulher
    { points: [815, 368, 1070, 370, 1070, 738, 815, 750] }, // homem de óculos
    { points: [372, 640, 725, 640, 725, 862, 372, 866] }, // jacaré
    { points: [10, 800, 355, 782, 355, 1088, 10, 1088] }, // carro
    { points: [380, 877, 722, 877, 722, 1088, 380, 1088] }, // homem com rifle
    { points: [742, 800, 815, 760, 1070, 745, 1070, 1088, 742, 1088] }, // barco
  ]),
  // O "VI" é arte pronta (scripts/logo-art/assets/gta6-vi.png), atrás do logo.
  decorations: [artDecoration(SLUG, "vi", 4)],
  texts: logoLines(SLUG, { stroke: { color: "#2b0b45", width: 12 } }),
  seo: {
    title: "Moldura GTA VI: sua foto na capa do GTA 6",
    description:
      "Coloque suas fotos na capa do GTA VI, com 9 quadros no layout da capa e o VI em degradê. Grátis, online e privado.",
    intro:
      "A moldura do GTA VI segue a capa: 9 quadros sobre fundo roxo escuro e o grande VI em degradê azul, rosa e laranja atrás do logo. Coloque suas fotos e baixe sua capa.",
    keywords: ["moldura gta 6", "capa gta vi", "sua foto na capa do gta 6", "montagem gta 6"],
  },
};
