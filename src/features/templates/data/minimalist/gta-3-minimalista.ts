import { gridSlots } from "../../layout";
import type { FrameTemplate } from "../../types";

export const gta3Minimalista: FrameTemplate = {
  slug: "gta-3-minimalista",
  collection: "inspired",
  name: "GTA III Minimalista",
  shortName: "III",
  year: 2001,
  accent: "#e5e5e5",
  canvas: { width: 1080, height: 1350 },
  background: { type: "solid", color: "#050505" },
  slotStyle: {
    borderColor: "#ffffff",
    borderWidth: 5,
    cornerRadius: 0,
    placeholderFill: "#1c1c1c",
    placeholderTextColor: "#8a8a8a",
  },
  slots: gridSlots({ x: 40, y: 40, width: 1000, height: 1010 }, 3, 3, 16, [
    [0, 0, 2, 1],
    [2, 0, 1, 2],
    [0, 1, 1, 1],
    [1, 1, 1, 1],
    [0, 2, 1, 1],
    [1, 2, 2, 1],
  ]),
  texts: [
    {
      id: "title",
      label: "Título",
      defaultContent: "Grand Theft Auto",
      font: "anton",
      fontSize: 92,
      color: "#ffffff",
      x: 40,
      y: 1080,
      width: 1000,
      align: "center",
      letterSpacing: 2,
      uppercase: true,
    },
    {
      id: "subtitle",
      label: "Subtítulo",
      defaultContent: "III",
      font: "anton",
      fontSize: 130,
      color: "#ffffff",
      x: 40,
      y: 1185,
      width: 1000,
      align: "center",
    },
  ],
  seo: {
    title: "Moldura GTA III minimalista: crie sua capa no estilo GTA 3",
    description:
      "Monte uma capa no estilo GTA III com suas fotos. Grátis, online e sem enviar suas imagens para nenhum servidor.",
    intro:
      "A moldura inspirada no GTA III traz o visual clássico de 2001: fundo preto, quadros com bordas brancas e o título em destaque. Escolha uma foto para cada quadro, ajuste o enquadramento e baixe a imagem pronta para postar.",
    keywords: ["moldura gta 3", "capa gta iii", "gta 3 foto", "montagem gta 3"],
  },
};
