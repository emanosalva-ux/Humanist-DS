import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COMPONENT_PAGES } from "./pages";

const root = join(__dirname, "..", "..");
const read = (file: string) => readFileSync(join(root, file), "utf8").replaceAll("\r\n", "\n");

/** Las secciones de docs/componentes.md, «Secciones de la página». La que no aplica se omite. */
const SECTIONS = [
  "Props", "Usage", "Variants", "Layout", "States and interactions", "Responsive behavior",
  "Edge cases", "Motion", "Accessibility", "Do's and don'ts", "Related components",
];

describe("páginas de los componentes", () => {
  it.each(COMPONENT_PAGES)("$title: solo secciones de la lista, en orden y con contenido", ({ file }) => {
    const page = read(file);
    const names = [...page.matchAll(/^## (.+)$/gm)].map((m) => m[1]!);
    expect(names).toEqual(SECTIONS.filter((s) => names.includes(s)));
    expect(names).toEqual(expect.arrayContaining(["Props", "Usage", "Accessibility"]));
    expect(page).not.toMatch(/^## .+\n\n(No tiene|No cambia|No aplica)/m);
  });
});
