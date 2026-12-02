import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { siteConfig } from "@/config/site";
import { EditorLoader } from "@/features/editor/components/EditorLoader";
import { getTemplate, getTemplateSlugs, templates } from "@/features/templates/registry";
import { absoluteUrl, JsonLd } from "@/lib/seo";

/** Só existem as molduras cadastradas: tudo é gerado no build (site estático). */
export const dynamicParams = false;

export function generateStaticParams() {
  return getTemplateSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/molduras/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplate(slug);
  if (!template) return {};
  const url = absoluteUrl(`/molduras/${slug}/`);
  return {
    // Sem o sufixo "| Moldura GTA": o título já cita o site e o Google corta após ~60 caracteres.
    title: { absolute: template.seo.title },
    description: template.seo.description,
    keywords: template.seo.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: template.seo.title,
      description: template.seo.description,
      url,
      type: "website",
      siteName: siteConfig.name,
    },
  };
}

export default async function TemplatePage({ params }: PageProps<"/molduras/[slug]">) {
  const { slug } = await params;
  const template = getTemplate(slug);
  if (!template) notFound();

  const others = templates.filter((t) => t.slug !== slug);

  return (
    <main
      style={{ "--accent": template.accent } as CSSProperties}
      className="mx-auto w-full max-w-6xl px-4 py-8"
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: siteConfig.name, item: absoluteUrl("/") },
            {
              "@type": "ListItem",
              position: 2,
              name: `Moldura ${template.name}`,
              item: absoluteUrl(`/molduras/${slug}/`),
            },
          ],
        }}
      />

      <nav aria-label="Navegação" className="mb-4 text-sm text-white/50">
        <Link href="/" className="hover:text-white">
          Molduras
        </Link>{" "}
        / <span className="text-white/80">{template.name}</span>
      </nav>

      <h1 className="mb-2 text-3xl font-bold sm:text-4xl">Moldura {template.name}</h1>
      <p className="mb-8 max-w-3xl text-white/70">{template.seo.intro}</p>

      <EditorLoader slug={slug} />

      <section aria-labelledby="outras" className="mt-16">
        <h2 id="outras" className="mb-4 text-xl font-bold">
          Outras molduras
        </h2>
        <div className="flex flex-wrap gap-2">
          {others.map((t) => (
            <Link
              key={t.slug}
              href={`/molduras/${t.slug}/`}
              className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold hover:border-white/40"
            >
              {t.name}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
