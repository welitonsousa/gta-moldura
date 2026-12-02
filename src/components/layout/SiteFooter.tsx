import Link from "next/link";
import { siteConfig } from "@/config/site";
import { templates } from "@/features/templates/registry";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-white/10">
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 text-sm text-white/50">
        <nav aria-label="Molduras" className="flex flex-wrap gap-x-4 gap-y-2">
          {templates.map((t) => (
            <Link key={t.slug} href={`/molduras/${t.slug}/`} className="hover:text-white">
              Moldura {t.name}
            </Link>
          ))}
        </nav>
        <p>{siteConfig.disclaimer}</p>
      </div>
    </footer>
  );
}
