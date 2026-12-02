import { gridSlots } from "../../layout";
import type { FrameTemplate } from "../../types";

export const gta5Minimalista: FrameTemplate = {
  slug: "gta-5-minimalista",
  collection: "inspired",
  name: "GTA V Minimalista",
  shortName: "V",
  year: 2013,
  accent: "#5fbf3f",
  canvas: { width: 1080, height: 1350 },
  background: { type: "solid", color: "#0c0c0c" },
  slotStyle: {
    borderColor: "#0c0c0c",
    borderWidth: 0,
    cornerRadius: 0,
    placeholderFill: "#262626",
    placeholderTextColor: "#9a9a9a",
  },
  slots: gridSlots({ x: 30, y: 30, width: 1020, height: 960 }, 4, 3, 14, [
    [0, 0, 1, 1],
    [1, 0, 2, 1],
    [3, 0, 1, 2],
    [0, 1, 2, 2],
    [2, 1, 1, 1],
    [2, 2, 2, 1],
  ]),
  texts: [
    {
      id: "title",
      label: "Título",
      defaultContent: "Grand Theft Auto",
      font: "anton",
      fontSize: 70,
      color: "#ffffff",
      x: 30,
      y: 1015,
      width: 1020,
      align: "center",
      letterSpacing: 3,
      uppercase: true,
    },
    {
      id: "subtitle",
      label: "Subtítulo",
      defaultContent: "V",
      font: "anton",
      fontSize: 220,
      color: "#5fbf3f",
      x: 30,
      y: 1095,
      width: 1020,
      align: "center",
      stroke: { color: "#ffffff", width: 6 },
    },
  ],
  seo: {
    title: "Moldura GTA V minimalista: monte sua capa no estilo GTA 5",
    description:
      "Crie uma montagem no estilo da capa do GTA V com 6 fotos. Grátis, online, em alta resolução e sem enviar suas fotos.",
    intro:
      "A moldura inspirada no GTA V reproduz a famosa grade de quadros separados por faixas pretas, com o grande V no rodapé. Perfeita para post no Instagram, papel de parede ou presente.",
    keywords: [
      "moldura gta 5",
      "capa gta v",
      "foto estilo gta 5",
      "montagem gta v",
      "gta 5 instagram",
    ],
  },
};
