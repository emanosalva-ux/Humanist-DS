import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { listDocs } from "../mcp/docs";
import { COMPONENT_PAGES, PAGES, findPage, nextPage, pageById, pageName, pageSection, sidebarOrder } from "./pages";
import { docsHref } from "./storybook-id";

const root = join(__dirname, "..", "..");
const docs = listDocs(root);

describe("pages", () => {
  it("lista cada página .mdx una vez, con su título y su archivo", () => {
    const fromFiles = docs.map((d) => `${d.title} → ${d.file}`).sort();
    const listed = [...PAGES, ...COMPONENT_PAGES].map((p) => `${p.title} → ${p.file}`).sort();
    expect(listed).toEqual(fromFiles);
  });

  it("cada componente tiene su página en la lista, con el título de sus stories", () => {
    const files = readdirSync(join(root, "src/components"))
      .filter((name) => /^[A-Z]\w*$/.test(name))
      .map((name) => `src/components/${name}/${name}.mdx`);
    expect(COMPONENT_PAGES.map((p) => p.file).sort()).toEqual(files.sort());
    for (const { title, file } of COMPONENT_PAGES) {
      expect(readFileSync(join(root, file.replace(/mdx$/, "stories.tsx")), "utf8")).toContain(`title: "${title}"`);
    }
  });

  it("cada página tiene cabecera y footer, y sus relacionadas existen", () => {
    for (const page of [...PAGES, ...COMPONENT_PAGES]) {
      const source = readFileSync(join(root, page.file), "utf8");
      expect(source, page.title).toMatch(/<PageHeader\b[^>]*>[\s\S]+?<\/PageHeader>/);
      expect(source, page.title).not.toMatch(/^# /m);
      const footer = source.match(/<PageFooter\b([^>]*)\/>/);
      expect(footer, page.title).not.toBeNull();
      const related = [...(footer![1]!.match(/related=\{\[([^\]]*)\]\}/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
      for (const title of related) expect(findPage(title!), `${page.title} → ${title}`).toBeDefined();
    }
  });

  it("la cabecera dice la carpeta principal, salvo en las páginas sueltas y en las introducciones", () => {
    expect(pageSection("Foundations/Colors")).toBe("Foundations");
    expect(pageSection("Foundations/Effects/Motion")).toBe("Foundations");
    expect(pageSection("Getting started")).toBeUndefined();
    expect(pageSection("Foundations/Introduction")).toBeUndefined();
  });

  it("cada sección tiene una introducción y Welcome lleva a ella; la de Foundations y la de Guides enlazan todas sus páginas", () => {
    const all = [...PAGES, ...COMPONENT_PAGES];
    const welcome = readFileSync(join(root, findPage("Welcome")!.file), "utf8");
    for (const section of new Set(all.filter((p) => p.title.includes("/")).map((p) => p.title.split("/")[0]!))) {
      const intro = findPage(`${section}/Introduction`);
      expect(intro, section).toBeDefined();
      expect(pageName(intro!.title)).toBe(section);
      expect(welcome, section).toContain(`title="${section}" href="${docsHref(intro!.title)}"`);
      // Los componentes se buscan en Catalog o con list_components: su introducción no los lista.
      if (section !== "Foundations" && section !== "Guides") continue;
      const source = readFileSync(join(root, intro!.file), "utf8");
      for (const { title } of all) {
        if (title.startsWith(`${section}/`) && title !== intro!.title) expect(source, title).toContain(`](${docsHref(title)})`);
      }
    }
  });

  it("arma el orden de la barra lateral con los grupos y sus hijas", () => {
    const order = sidebarOrder();
    expect(order.slice(0, 6)).toEqual(["Welcome", "Getting started", "Catalog", "AI agents", "Contributing", "Changelog"]);
    expect(order[order.indexOf("Components") + 1]).toEqual([
      "Introduction",
      "Actions and navigation", ["Button", "ContextualMenu", "IconButton", "Link"],
      "Form fields", ["InputField", "InputFieldOptions", "InputOtp", "TextArea"],
      "Layout and structure", ["Divider"],
      "Status and feedback", ["Badge", "BadgeFilter", "Tooltip"],
      "Text and icons", ["Heading", "Icon", "Text", "TextMono"],
    ]);
    const foundations = order[order.indexOf("Foundations") + 1] as unknown[];
    expect(foundations[foundations.indexOf("Scale") + 1]).toEqual(["Spacing", "Sizing", "Breakpoints"]);
    expect(foundations[foundations.indexOf("Border") + 1]).toEqual(["Width", "Radius"]);
    expect(foundations[foundations.indexOf("Effects") + 1]).toEqual(["Shadows", "Layers", "Motion", "Opacity"]);
    expect(order.filter((o) => typeof o === "string").slice(6)).toEqual(["Foundations", "Guides", "Components", "Patterns"]);
  });

  it("da la página siguiente y la página de un id", () => {
    expect(nextPage("Changelog")?.title).toBe("Foundations/Introduction");
    expect(nextPage("Guides/Hotkeys")?.title).toBe("Components/Introduction");
    expect(nextPage(COMPONENT_PAGES.at(-1)!.title)?.title).toBe("Patterns/Introduction");
    expect(nextPage("Patterns/Skeleton loading")).toBeUndefined();
    expect(pageById("patterns-skeleton-loading--docs")?.title).toBe("Patterns/Skeleton loading");
  });
});
