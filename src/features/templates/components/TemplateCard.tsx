import Link from "next/link";
import type { CSSProperties } from "react";
import type { FrameTemplate } from "../types";
import { TemplatePreview } from "./TemplatePreview";

export function TemplateCard({ template }: { template: FrameTemplate }) {
  return (
    <Link
      href={`/molduras/${template.slug}/`}
      style={{ "--accent": template.accent } as CSSProperties}
      className="group block rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition hover:-translate-y-1 hover:border-[var(--accent)]"
    >
      <TemplatePreview template={template} className="w-full rounded-lg" />
      <div className="flex items-baseline justify-between px-1 pt-3">
        <h3 className="text-lg font-bold">{template.name}</h3>
        <span className="text-sm text-white/50">
          {template.slots.length} fotos · {template.year}
        </span>
      </div>
      <span className="block px-1 pt-1 text-sm font-semibold text-[var(--accent)]">
        Usar esta moldura →
      </span>
    </Link>
  );
}
