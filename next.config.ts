import type { NextConfig } from "next";

/**
 * Site 100% estático, publicado no GitHub Pages.
 *
 * BASE_PATH: use "/nome-do-repo" quando o site ficar em usuario.github.io/nome-do-repo.
 * Deixe vazio com domínio próprio ou repositório usuario.github.io.
 * O workflow de deploy define esse valor automaticamente.
 */
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
