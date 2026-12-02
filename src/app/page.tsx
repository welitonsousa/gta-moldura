import { siteConfig } from "@/config/site";
import { faq } from "@/content/faq";
import { TemplateCard } from "@/features/templates/components/TemplateCard";
import { collections, getTemplatesByCollection } from "@/features/templates/registry";
import { absoluteUrl, JsonLd } from "@/lib/seo";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: siteConfig.name,
          url: absoluteUrl("/"),
          description: siteConfig.description,
          applicationCategory: "MultimediaApplication",
          operatingSystem: "Qualquer navegador",
          inLanguage: "pt-BR",
          offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />

      <section className="mb-12 max-w-3xl">
        <h1 className="font-display text-5xl leading-tight uppercase sm:text-6xl">
          Sua foto na capa do GTA
        </h1>
        <p className="mt-4 text-lg text-white/70">
          Escolha uma moldura, coloque suas fotos em cada quadro, personalize o texto e baixe sua
          capa em alta resolução. Grátis, sem cadastro e suas fotos nunca saem do seu aparelho.
        </p>
      </section>

      <div id="molduras" className="scroll-mt-6 space-y-14">
        {collections.map((c) => (
          <section key={c.id} aria-labelledby={`colecao-${c.id}`}>
            <h2 id={`colecao-${c.id}`} className="text-2xl font-bold">
              {c.title}
            </h2>
            <p className="mt-1 mb-6 text-white/60">{c.description}</p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {getTemplatesByCollection(c.id).map((t) => (
                <TemplateCard key={t.slug} template={t} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <section aria-labelledby="como-funciona" className="mt-16 grid gap-6 sm:grid-cols-3">
        <h2 id="como-funciona" className="sr-only">
          Como funciona
        </h2>
        {[
          ["1. Escolha", "Pegue a moldura do seu GTA favorito, do III ao VI."],
          ["2. Monte", "Coloque uma foto em cada quadro e arraste para enquadrar."],
          ["3. Baixe", "Edite o texto e baixe a imagem pronta para postar."],
        ].map(([title, text]) => (
          <div key={title} className="rounded-xl border border-white/10 p-5">
            <h3 className="font-display text-xl uppercase">{title}</h3>
            <p className="mt-2 text-white/70">{text}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="faq-titulo" className="mt-16 max-w-3xl">
        <h2 id="faq-titulo" className="mb-4 text-2xl font-bold">
          Perguntas frequentes
        </h2>
        <div className="divide-y divide-white/10 rounded-xl border border-white/10">
          {faq.map((item) => (
            <details key={item.question} className="group p-4">
              <summary className="cursor-pointer font-semibold">{item.question}</summary>
              <p className="mt-2 text-white/70">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
