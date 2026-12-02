import { gridSlots } from "../../layout";
import type { FrameTemplate } from "../../types";

export const gta4Minimalista: FrameTemplate = {
  slug: "gta-4-minimalista",
  collection: "inspired",
  name: "GTA IV Minimalista",
  shortName: "IV",
  year: 2008,
  accent: "#c9b27c",
  canvas: { width: 1080, height: 1350 },
  background: {
    type: "linear",
    angle: 90,
    stops: [
      [0, "#2e2b26"],
      [1, "#0f0e0c"],
    ],
  },
  slotStyle: {
    borderColor: "#000000",
    borderWidth: 6,
    cornerRadius: 0,
    placeholderFill: "#3a362f",
    placeholderTextColor: "#b5a988",
  },
  slots: gridSlots({ x: 40, y: 40, width: 1000, height: 990 }, 3, 3, 14, [
    [0, 0, 1, 1],
    [1, 0, 2, 1],
    [0, 1, 2, 1],
    [2, 1, 1, 2],
    [0, 2, 1, 1],
    [1, 2, 1, 1],
  ]),
  texts: [
    {
      id: "title",
      label: "Título",
      defaultContent: "Grand Theft Auto",
      font: "oswald",
      fontSize: 72,
      color: "#f0ead8",
      x: 40,
      y: 1060,
      width: 1000,
      align: "center",
      letterSpacing: 1,
    },
    {
      id: "subtitle",
      label: "Subtítulo",
      defaultContent: "IV",
      font: "oswald",
      fontSize: 160,
      color: "#c9b27c",
      x: 40,
      y: 1140,
      width: 1000,
      align: "center",
    },
  ],
  seo: {
    title: "Moldura GTA IV minimalista: crie sua capa no estilo GTA 4",
    description:
      "Monte uma capa no estilo GTA IV com suas fotos, em tons escuros de Liberty City. Grátis, online e privado.",
    intro:
      "A moldura inspirada no GTA IV tem o clima urbano e escuro de 2008, com quadros de bordas pretas e o título em tons envelhecidos. Escolha 6 fotos, ajuste cada uma e baixe a imagem final.",
    keywords: ["moldura gta 4", "capa gta iv", "foto estilo gta 4", "montagem gta iv"],
  },
};
