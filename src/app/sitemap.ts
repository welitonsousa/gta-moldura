import type { MetadataRoute } from "next";
import { templates } from "@/features/templates/registry";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    ...templates.map((t) => ({
      url: absoluteUrl(`/molduras/${t.slug}/`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
