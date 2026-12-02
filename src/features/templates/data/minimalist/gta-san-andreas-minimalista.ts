import { gridSlots } from "../../layout";
import type { FrameTemplate } from "../../types";

export const gtaSanAndreasMinimalista: FrameTemplate = {
  slug: "gta-san-andreas-minimalista",
  collection: "inspired",
  name: "GTA San Andreas Minimalista",
  shortName: "San Andreas",
  year: 2004,
  accent: "#e0912f",
  canvas: { width: 1080, height: 1350 },
  background: { type: "solid", color: "#f3efe4" },
  slotStyle: {
    borderColor: "#111111",
    borderWidth: 8,
    cornerRadius: 0,
    placeholderFill: "#ddd6c4",
    placeholderTextColor: "#5b5446",
  },
  slots: gridSlots({ x: 40, y: 40, width: 1000, height: 1000 }, 3, 4, 14, [
    [0, 0, 1, 2],
    [1, 0, 2, 1],
    [1, 1, 1, 1],
    [2, 1, 1, 2],
    [0, 2, 2, 1],
    [0, 3, 1, 1],
    [1, 3, 1, 1],
    [2, 3, 1, 1],
  ]),
  texts: [
    {
      id: "title",
      label: "Título",
      defaultContent: "Grand Theft Auto",
      font: "anton",
      fontSize: 84,
      color: "#111111",
      x: 40,
      y: 1065,
      width: 1000,
      align: "center",
      letterSpacing: 2,
      uppercase: true,
    },
    {
      id: "subtitle",
      label: "Subtítulo",
      defaultContent: "San Andreas",
      font: "anton",
      fontSize: 120,
      color: "#e0912f",
      x: 40,
      y: 1160,
      width: 1000,
      align: "center",
      uppercase: true,
      stroke: { color: "#111111", width: 4 },
    },
  ],
  seo: {
    title: "Moldura GTA San Andreas minimalista: monte sua capa estilo San Andreas",
    description:
      "Faça uma montagem no estilo da capa do GTA San Andreas com até 8 fotos. Grátis, online e suas fotos não saem do celular.",
    intro:
      "A moldura inspirada no GTA San Andreas recria a grade de quadros com bordas pretas e fundo claro da capa de 2004. São 8 espaços para você contar a sua história e trocar o título por qualquer texto.",
    keywords: [
      "moldura gta san andreas",
      "capa san andreas",
      "foto estilo gta sa",
      "montagem gta san andreas",
    ],
  },
};
