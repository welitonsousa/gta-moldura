"use client";

import dynamic from "next/dynamic";
import { getTemplate } from "@/features/templates/registry";

/** O Konva depende do canvas do navegador, então o editor só carrega no cliente. */
const Editor = dynamic(() => import("./Editor"), {
  ssr: false,
  loading: () => (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]" aria-busy="true">
      <div className="mx-auto mt-12 aspect-[4/5] w-full max-w-[640px] animate-pulse rounded-lg bg-white/5" />
      <div className="h-96 animate-pulse rounded-xl bg-white/5" />
    </div>
  ),
});

export function EditorLoader({ slug }: { slug: string }) {
  const template = getTemplate(slug);
  if (!template) return null;
  return <Editor template={template} />;
}
