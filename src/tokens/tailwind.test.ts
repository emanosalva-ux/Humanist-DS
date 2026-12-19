import { describe, expect, it } from "vitest";
import { compile } from "@tailwindcss/node";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const STYLES = fileURLToPath(new URL("../styles/", import.meta.url));

/** Compila theme.css con Tailwind real y devuelve el CSS de las clases pedidas. */
async function build(candidates: string[]) {
  const css = `@import "tailwindcss";\n@import "./theme.css";`;
  const compiler = await compile(css, {
    base: STYLES,
    onDependency: () => {},
  });
  return compiler.build(candidates);
}

describe("theme.css compila con Tailwind", () => {
  it("genera las utilidades de Humanist aunque se reinicie --color-*", async () => {
    const out = await build([
      "bg-surface", "text-heading", "border-default", "divide-default", "ring-2", "ring-focus",
      "bg-transparent", "text-current", "fill-chart-green", "stroke-chart-primary-3",
      "shadow-md", "rounded-md", "ease-out", "max-w-content-md", "w-overlay-md", "max-h-overlay",
      "text-h1", "text-sm", "font-medium", "opacity-disabled", "bg-surface/50",
    ]);
    for (const needle of [
      ".bg-surface", ".text-heading", ".border-default", ".ring-focus", ".bg-transparent",
      ".fill-chart-green", ".shadow-md", ".rounded-md", ".max-w-content-md", ".w-overlay-md", ".max-h-overlay",
      ".text-h1", ".text-sm", ".font-medium",
    ]) {
      expect(out, `falta ${needle}`).toContain(needle);
    }
  });

  it("no genera colores ni tamaños por defecto de Tailwind", async () => {
    const out = await build(["bg-red-500", "text-gray-700", "text-md", "text-xl", "text-5xl", "shadow-elevation-2", "shadow-2xl", "ease-enter", "w-dialog", "max-h-dialog", "font-black", "rounded-3xl"]);
    for (const needle of [".bg-red-500", ".text-gray-700", ".text-md", ".text-xl", ".text-5xl", ".shadow-elevation-2", ".shadow-2xl", ".ease-enter", ".w-dialog", ".max-h-dialog", ".font-black"]) {
      expect(out, `no debería existir ${needle}`).not.toContain(needle);
    }
  });

  it("text-lg usa variables que Mobile sobrescribe bajo 40rem", async () => {
    const out = await build(["text-lg", "text-h1", "font-medium"]);
    expect(out).toMatch(/font-size:\s*var\(--text-lg\)/);
    expect(out).toMatch(/@media \(width < 40rem\)/);
    expect(out).toMatch(/--font-weight-medium:\s*500/);
    expect(out).not.toMatch(/--font-weight-medium:\s*550/);
    expect(out).toMatch(/--text-h1--font-weight:\s*var\(--font-weight-bold\)/);
  });
});
void dirname; void resolve; void readFileSync;

describe("los ejemplos de la documentación usan clases que existen", () => {
  it("Quick start", async () => {
    const mdx = readFileSync(fileURLToPath(new URL("../stories/getting-started/QuickStart.mdx", import.meta.url)), "utf8");
    const classes = [...mdx.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1]!.split(/\s+/));
    expect(classes.length).toBeGreaterThan(5);
    const out = await build(classes);
    for (const c of classes) expect(out, `falta .${c}`).toContain(`.${c}`);
  });
});
