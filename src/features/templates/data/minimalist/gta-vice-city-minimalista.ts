import { gridSlots } from "../../layout";
import type { FrameTemplate } from "../../types";

export const gtaViceCityMinimalista: FrameTemplate = {
  slug: "gta-vice-city-minimalista",
  collection: "inspired",
  name: "GTA Vice City Minimalista",
  shortName: "Vice City",
  year: 2002,
  accent: "#ff4fa8",
  canvas: { width: 1080, height: 1350 },
  background: {
    type: "linear",
    angle: 90,
    stops: [
      [0, "#ff8fd0"],
      [0.55, "#9b4fd6"],
      [1, "#16c4d6"],
    ],
  },
  slotStyle: {
    borderColor: "#ffffff",
    borderWidth: 10,
    cornerRadius: 0,
    placeholderFill: "rgba(255,255,255,0.18)",
    placeholderTextColor: "#ffffff",
  },
  slots: gridSlots({ x: 40, y: 40, width: 1000, height: 960 }, 4, 3, 22, [
    [0, 0, 2, 2],
    [2, 0, 2, 1],
    [2, 1, 1, 1],
    [3, 1, 1, 1],
    [0, 2, 1, 1],
    [1, 2, 3, 1],
  ]),
  texts: [
    {
      id: "title",
      label: "Título",
      defaultContent: "Grand Theft Auto",
      font: "oswald",
      fontSize: 50,
      color: "#ffffff",
      x: 40,
      y: 1035,
      width: 1000,
      align: "center",
      letterSpacing: 10,
      uppercase: true,
      shadow: { color: "rgba(0,0,0,0.45)", blur: 8, offsetX: 0, offsetY: 3 },
    },
    {
      id: "subtitle",
      label: "Subtítulo",
      defaultContent: "Vice City",
      font: "pacifico",
      fontSize: 140,
      color: "#ff3fa4",
      x: 40,
      y: 1085,
      width: 1000,
      align: "center",
      stroke: { color: "#ffffff", width: 5 },
      shadow: { color: "rgba(60,0,60,0.55)", blur: 14, offsetX: 0, offsetY: 6 },
    },
  ],
  seo: {
    title: "Moldura GTA Vice City minimalista: capa estilo Vice City com suas fotos",
    description:
      "Crie uma capa no estilo GTA Vice City com suas fotos, com tons neon dos anos 80. Grátis, online e privado.",
    intro:
      "A moldura inspirada no GTA Vice City usa o pôr do sol rosa e azul de Miami nos anos 80, quadros com bordas brancas e o título em letra cursiva. Coloque suas fotos, troque o texto e baixe a montagem em alta resolução.",
    keywords: [
      "moldura gta vice city",
      "capa vice city",
      "foto estilo vice city",
      "montagem gta vice city",
    ],
  },
};
