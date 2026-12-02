import { siteConfig } from "@/config/site";

/** URL absoluta, já com o caminho do repositório no GitHub Pages quando houver. */
export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path}`;
}

/** Dados estruturados (schema.org) que o Google usa para entender a página. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
