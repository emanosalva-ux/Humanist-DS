import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { listDocs } from "../mcp/docs";
import { PAGES, nextPage, pageById, sidebarOrder } from "./pages";

const root = join(__dirname, "..", "..");
const docs = listDocs(root);

describe("pages", () => {
  it("lista cada página .mdx una vez, con su título y su archivo", () => {
    const fromFiles = docs.map((d) => `${d.title} → ${d.file}`).sort();
    const listed = PAGES.map((p) => `${p.title} → ${p.file}`).sort();
    expect(listed).toEqual(fromFiles);
  });

  it("cada página tiene cabecera y footer, y sus relacionadas existen", () => {
    for (const page of PAGES) {
      const source = readFileSync(join(root, page.file), "utf8");
      expect(source, page.title).toMatch(/<PageHeader\b[^>]*>[\s\S]+?<\/PageHeader>/);
      expect(source, page.title).not.toMatch(/^# /m);
      const footer = source.match(/<PageFooter\b([^>]*)\/>/);
      expect(footer, page.title).not.toBeNull();
      const related = [...(footer![1]!.match(/related=\{\[([^\]]*)\]\}/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      for (const title of related) expect(PAGES.some((p) => p.title === title), `${page.title} → ${title}`).toBe(true);
    }
  });

  it("arma el orden de la barra lateral con los grupos y sus hijas", () => {
    const order = sidebarOrder({ Reference: ["Utilities check"] });
    expect(order.slice(0, 6)).toEqual(["Welcome", "Getting started", "Catalog", "AI agents", "Contributing", "Changelog"]);
    expect(order[order.indexOf("Reference") + 1]).toEqual(["Glossary", "Equivalences", "Utilities check"]);
    expect(order.filter((o) => typeof o === "string").slice(6)).toEqual(["Foundations", "Guides", "Text", "Components", "Reference"]);
  });

  it("da la página siguiente y la página de un id", () => {
    expect(nextPage("Changelog")?.title).toBe("Foundations/Colors");
    expect(nextPage(PAGES.at(-1)!.title)).toBeUndefined();
    expect(pageById("guides-skeleton-loading--docs")?.title).toBe("Guides/Skeleton loading");
  });
});
