export const siteConfig = {
  name: "Moldura GTA",
  shortDescription: "Crie capas no estilo GTA com suas fotos",
  description:
    "Monte uma capa no estilo GTA III, Vice City, San Andreas, GTA IV, GTA V ou GTA VI com suas fotos. Grátis, online e suas imagens nunca saem do seu dispositivo.",
  /** Definido no deploy (GitHub Actions). Em desenvolvimento usa localhost. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  locale: "pt_BR",
  disclaimer:
    "Projeto de fã, sem fins lucrativos e sem afiliação com a Rockstar Games ou a Take-Two Interactive. Grand Theft Auto e GTA são marcas de seus respectivos donos.",
} as const;

/** Prefixa caminhos de /public com o basePath (necessário no GitHub Pages). */
export function withBasePath(path: string): string {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
