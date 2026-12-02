import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { gridSlots } from "./layout";
import { collections, getTemplate, getTemplatesByCollection, templates } from "./registry";
import type { FontKey } from "./types";

const FONT_KEYS: FontKey[] = [
  "anton",
  "oswald",
  "pacifico",
  "bebas",
  "logo",
  "script",
  "blackletter",
  "slab",
];

describe("registro de molduras", () => {
  it("tem as 6 capas clássicas nos endereços principais", () => {
    expect(getTemplatesByCollection("classic").map((t) => t.slug)).toEqual([
      "gta-3",
      "gta-vice-city",
      "gta-san-andreas",
      "gta-4",
      "gta-5",
      "gta-6",
    ]);
  });

  it("mantém as 6 minimalistas", () => {
    expect(getTemplatesByCollection("inspired").map((t) => t.slug)).toEqual([
      "gta-3-minimalista",
      "gta-vice-city-minimalista",
      "gta-san-andreas-minimalista",
      "gta-4-minimalista",
      "gta-5-minimalista",
      "gta-6-minimalista",
    ]);
  });

  it("toda coleção tem título e pelo menos uma moldura", () => {
    for (const c of collections) {
      expect(c.title).toBeTruthy();
      expect(getTemplatesByCollection(c.id).length).toBeGreaterThan(0);
    }
  });

  it("não repete slugs e encontra cada moldura pelo slug", () => {
    expect(new Set(templates.map((t) => t.slug)).size).toBe(templates.length);
    for (const t of templates) expect(getTemplate(t.slug)).toBe(t);
    expect(getTemplate("nao-existe")).toBeUndefined();
  });

  // Validação de cada moldura: pega erro de digitação ao criar uma nova.
  describe.each(templates.map((t) => [t.slug, t] as const))("%s", (_, t) => {
    it("tem slug válido para URL", () => {
      expect(t.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    });

    it("tem espaços de foto com ids únicos e dentro do canvas", () => {
      expect(t.slots.length).toBeGreaterThan(0);
      expect(new Set(t.slots.map((s) => s.id)).size).toBe(t.slots.length);
      for (const s of t.slots) {
        expect(s.width).toBeGreaterThan(0);
        expect(s.height).toBeGreaterThan(0);
        expect(s.x).toBeGreaterThanOrEqual(0);
        expect(s.y).toBeGreaterThanOrEqual(0);
        expect(s.x + s.width).toBeLessThanOrEqual(t.canvas.width);
        expect(s.y + s.height).toBeLessThanOrEqual(t.canvas.height);
        if (s.shape) {
          // Polígono válido e dentro da caixa do quadro.
          expect(s.shape.length % 2).toBe(0);
          expect(s.shape.length).toBeGreaterThanOrEqual(6);
          s.shape.forEach((v, i) => {
            const [min, max] = i % 2 === 0 ? [s.x, s.x + s.width] : [s.y, s.y + s.height];
            expect(v).toBeGreaterThanOrEqual(min);
            expect(v).toBeLessThanOrEqual(max);
          });
        }
      }
    });

    it("tem textos com ids únicos, fonte conhecida e dentro do canvas", () => {
      expect(new Set(t.texts.map((x) => x.id)).size).toBe(t.texts.length);
      for (const text of t.texts) {
        expect(FONT_KEYS).toContain(text.font);
        // O centro do texto precisa estar dentro do canvas (a caixa pode ser maior).
        const cx = text.x + text.width / 2;
        expect(cx).toBeGreaterThan(0);
        expect(cx).toBeLessThan(t.canvas.width);
        expect(text.y).toBeGreaterThanOrEqual(0);
        expect(text.y + text.fontSize).toBeLessThanOrEqual(t.canvas.height);
      }
    });

    it("tem a arte do logo gerada em public/ e dentro do canvas", () => {
      const arts = [
        ...t.texts.flatMap((x) => (x.art ? [x.art] : [])),
        ...(t.decorations ?? []).flatMap((d) => (d.shape === "image" ? [d] : [])),
      ];
      for (const art of arts) {
        expect(existsSync(join(process.cwd(), "public", art.src))).toBe(true);
        expect(art.x).toBeGreaterThanOrEqual(0);
        expect(art.y).toBeGreaterThanOrEqual(0);
        expect(art.x + art.width).toBeLessThanOrEqual(t.canvas.width);
        expect(art.y + art.height).toBeLessThanOrEqual(t.canvas.height);
      }
    });

    it("tem filtros de cor com cores hex válidas", () => {
      for (const slot of t.slots) {
        if (!slot.filter) continue;
        for (const c of [slot.filter.shadow, slot.filter.mid, slot.filter.highlight]) {
          expect(c).toMatch(/^#[0-9a-f]{6}$/i);
        }
      }
    });

    it("tem decorações com ids únicos e polígonos válidos", () => {
      const decorations = t.decorations ?? [];
      expect(new Set(decorations.map((d) => d.id)).size).toBe(decorations.length);
      const textIds = new Set(t.texts.map((x) => x.id));
      for (const d of decorations) {
        if (d.followsText) expect(textIds).toContain(d.followsText);
        if (d.shape === "polygon") {
          expect(d.points.length % 2).toBe(0);
          expect(d.points.length).toBeGreaterThanOrEqual(6);
        }
      }
    });

    it("tem textos de SEO preenchidos", () => {
      expect(t.seo.title.length).toBeGreaterThan(10);
      expect(t.seo.description.length).toBeGreaterThan(50);
      expect(t.seo.description.length).toBeLessThanOrEqual(160);
    });
  });
});

describe("gridSlots", () => {
  it("divide a área respeitando o espaçamento", () => {
    const [a, b] = gridSlots({ x: 0, y: 0, width: 210, height: 100 }, 2, 1, 10, [
      [0, 0],
      [1, 0],
    ]);
    expect(a).toEqual({ id: "slot-1", x: 0, y: 0, width: 100, height: 100 });
    expect(b).toEqual({ id: "slot-2", x: 110, y: 0, width: 100, height: 100 });
  });

  it("junta células quando o espaço ocupa mais de uma coluna", () => {
    const [wide] = gridSlots({ x: 0, y: 0, width: 210, height: 100 }, 2, 1, 10, [[0, 0, 2, 1]]);
    expect(wide.width).toBe(210);
  });
});
