import { gta3 } from "./data/classic/gta-3";
import { gta4 } from "./data/classic/gta-4";
import { gta5 } from "./data/classic/gta-5";
import { gta6 } from "./data/classic/gta-6";
import { gtaSanAndreas } from "./data/classic/gta-san-andreas";
import { gtaViceCity } from "./data/classic/gta-vice-city";
import { gta3Minimalista } from "./data/minimalist/gta-3-minimalista";
import { gta4Minimalista } from "./data/minimalist/gta-4-minimalista";
import { gta5Minimalista } from "./data/minimalist/gta-5-minimalista";
import { gta6Minimalista } from "./data/minimalist/gta-6-minimalista";
import { gtaSanAndreasMinimalista } from "./data/minimalist/gta-san-andreas-minimalista";
import { gtaViceCityMinimalista } from "./data/minimalist/gta-vice-city-minimalista";
import type { FrameTemplate, TemplateCollection } from "./types";

/** Ordem de exibição na galeria. Para adicionar uma moldura, inclua-a aqui. */
export const templates: readonly FrameTemplate[] = [
  gta3,
  gtaViceCity,
  gtaSanAndreas,
  gta4,
  gta5,
  gta6,
  gta3Minimalista,
  gtaViceCityMinimalista,
  gtaSanAndreasMinimalista,
  gta4Minimalista,
  gta5Minimalista,
  gta6Minimalista,
];

export const collections: ReadonlyArray<{
  id: TemplateCollection;
  title: string;
  description: string;
}> = [
  {
    id: "classic",
    title: "Capas clássicas",
    description: "O layout das capas originais, com os quadros e o logo no mesmo lugar.",
  },
  {
    id: "inspired",
    title: "Minimalistas",
    description: "Releituras simples, com menos quadros e as cores de cada jogo.",
  },
];

const bySlug = new Map(templates.map((t) => [t.slug, t]));

export function getTemplate(slug: string): FrameTemplate | undefined {
  return bySlug.get(slug);
}

export function getTemplateSlugs(): string[] {
  return templates.map((t) => t.slug);
}

export function getTemplatesByCollection(collection: TemplateCollection): FrameTemplate[] {
  return templates.filter((t) => t.collection === collection);
}
