import { gridSlots } from "../../layout";
import type { FrameTemplate } from "../../types";

export const gta6Minimalista: FrameTemplate = {
  slug: "gta-6-minimalista",
  collection: "inspired",
  name: "GTA VI Minimalista",
  shortName: "VI",
  year: 2026,
  accent: "#ff6a7a",
  canvas: { width: 1080, height: 1350 },
  background: {
    type: "linear",
    angle: 120,
    stops: [
      [0, "#ffb347"],
      [0.5, "#ff4f8b"],
      [1, "#6a3fd1"],
    ],
  },
  slotStyle: {
    borderColor: "#ffffff",
    borderWidth: 0,
    cornerRadius: 22,
    placeholderFill: "rgba(255,255,255,0.2)",
    placeholderTextColor: "#ffffff",
  },
  slots: gridSlots({ x: 40, y: 40, width: 1000, height: 960 }, 2, 3, 20, [
    [0, 0, 1, 2],
    [1, 0, 1, 1],
    [1, 1, 1, 1],
    [0, 2, 2, 1],
  ]),
  texts: [
    {
      id: "title",
      label: "Título",
      defaultContent: "Grand Theft Auto",
      font: "bebas",
      fontSize: 66,
      color: "#ffffff",
      x: 40,
      y: 1030,
      width: 1000,
      align: "center",
      letterSpacing: 12,
      uppercase: true,
    },
    {
      id: "subtitle",
      label: "Subtítulo",
      defaultContent: "VI",
      font: "bebas",
      fontSize: 230,
      color: "#ffffff",
      x: 40,
      y: 1095,
      width: 1000,
      align: "center",
      shadow: { color: "rgba(120,0,80,0.6)", blur: 24, offsetX: 0, offsetY: 8 },
    },
  ],
  seo: {
    title: "Moldura GTA VI minimalista: crie sua capa no estilo GTA 6",
    description:
      "Monte uma capa no estilo GTA VI com suas fotos, nas cores do pôr do sol de Leonida. Grátis, online e privado.",
    intro:
      "A moldura inspirada no GTA VI usa o degradê laranja, rosa e roxo dos materiais de divulgação do jogo, com quadros de cantos arredondados. Coloque 4 fotos e baixe sua capa para postar.",
    keywords: [
      "moldura gta 6",
      "capa gta vi",
      "foto estilo gta 6",
      "montagem gta vi",
      "gta 6 foto",
    ],
  },
};
