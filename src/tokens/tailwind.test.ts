import { describe, expect, it } from "vitest";
import { compile } from "@tailwindcss/node";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { model, themeSource } from "./load-theme.node";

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
      "bg-surface", "text-default", "border-default", "divide-default", "outline-2", "outline-focus",
      "bg-transparent", "text-current", "fill-chart-green", "stroke-chart-scale-3", "fill-chart-green/20",
      "shadow-md", "rounded-md", "ease-bounce", "duration-300", "border-2", "max-w-208", "w-112", "h-360",
      "text-h1", "text-sm", "font-medium", "font-semibold", "tracking-wide", "opacity-dimmed", "z-overlay", "bg-surface/50",
    ]);
    for (const needle of [
      ".bg-surface", ".text-default", ".border-default", ".outline-focus", ".bg-transparent",
      ".fill-chart-green", ".shadow-md", ".rounded-md", ".ease-bounce", ".duration-300", ".border-2", ".max-w-208", ".w-112", ".h-360", ".opacity-dimmed", ".z-overlay",
      ".text-h1", ".text-sm", ".font-medium", ".font-semibold", ".tracking-wide",
    ]) {
      expect(out, `falta ${needle}`).toContain(needle);
    }
  });

  it("no genera colores ni tamaños por defecto de Tailwind", async () => {
    const out = await build(["bg-red-500", "text-gray-700", "text-md", "text-lg", "text-xl", "text-5xl", "shadow-elevation-2", "shadow-2xl", "ease-enter", "w-dialog", "max-h-dialog", "font-black", "tracking-tight", "tracking-wider", "rounded-3xl", "ring-focus", "max-w-xs", "max-w-2xl", "p-208", "p-0.5"]);
    for (const needle of [".bg-red-500", ".text-gray-700", ".text-md", ".text-lg", ".text-xl", ".text-5xl", ".shadow-elevation-2", ".shadow-2xl", ".ease-enter", ".w-dialog", ".max-h-dialog", ".font-black", ".tracking-tight", ".tracking-wider", ".ring-focus", ".max-w-xs", ".max-w-2xl", ".p-208", ".p-0\\.5"]) {
      expect(out, `no debería existir ${needle}`).not.toContain(needle);
    }
  });

  it("tampoco lo que Tailwind trae y no es del sistema, salvo animate-spin", async () => {
    const gone = [
      "leading-tight", "leading-snug", "leading-normal", "leading-relaxed", "leading-loose", "blur", "blur-sm", "backdrop-blur-md", "drop-shadow", "drop-shadow-md",
      "inset-shadow-sm", "shadow-inner", "text-shadow-sm", "perspective-near", "font-serif", "animate-pulse", "animate-ping", "animate-bounce",
    ];
    const out = await build([...gone, "animate-spin", "leading-none"]);
    const classes = [...out.matchAll(/^\s*\.([\w-]+) \{/gm)].map((m) => m[1]);
    expect(classes.sort()).toEqual(["animate-spin", "leading-none"]);
    expect(out).toContain("@keyframes spin");
    expect(out).not.toMatch(/@keyframes (pulse|ping|bounce)/);
  });

  it("los breakpoints son los de Humanist", async () => {
    const out = await build(["sm:p-4", "md:p-4", "lg:p-4", "xl:p-4", "2xl:p-4", "max-md:p-2"]);
    const widths = [...out.matchAll(/@media \(width >= ([^)]+)\)/g)].map((m) => m[1]);
    expect(widths).toEqual(["412px", "744px", "1280px", "1440px", "1920px"]);
    expect(out).toContain("@media (width < 744px)");
  });

  it("los anchos de contenedor limitan el contenido y crean sus variantes", async () => {
    const names = model.containers.map((c) => c.name);
    // `@7xl:` es de Tailwind y no de Humanist: no debe generar nada.
    const out = await build([...names.flatMap((n) => [`max-w-${n}`, `@${n}:p-4`]), "@7xl:p-4"]);
    for (const n of names) expect(out).toContain(`max-width: var(--container-${n})`);
    expect([...out.matchAll(/@container \(width >= ([^)]+)\)/g)].map((m) => m[1])).toEqual(model.containers.map((c) => c.value));
  });

  it("al adaptar hacia abajo gana el breakpoint más pequeño", async () => {
    const out = await build(["max-md:p-1", "max-lg:p-2", "p-4"]);
    const at = (s: string) => out.indexOf(s);
    expect(at(".p-4")).toBeGreaterThan(-1);
    expect(at("(width < 1280px)")).toBeGreaterThan(at(".p-4"));
    expect(at("(width < 744px)")).toBeGreaterThan(at("(width < 1280px)"));
  });

  it("los estilos de texto leen sus variables y no cambian en móvil", async () => {
    const out = await build(["text-h2", "text-h1", "font-medium"]);
    expect(out).toMatch(/font-size:\s*var\(--text-h2\)/);
    expect(out).not.toMatch(/@media \(width < 40rem\)/);
    expect(out).toMatch(/--font-weight-medium:\s*500/);
    expect(out).toMatch(/--text-h1--font-weight:\s*var\(--font-weight-extrabold\)/);
  });
});

describe("modo", () => {
  /** Cada regla con las reglas que la contienen, sin espacios. */
  const css = themeSource.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "");
  const body = (start: string) => {
    const from = css.indexOf(start);
    expect(from, start).toBeGreaterThan(-1);
    return css.slice(from + start.length, css.indexOf("}", from));
  };

  it("sin data-theme sigue al sistema, con los mismos valores que data-theme=\"dark\"", () => {
    expect(body('@media(prefers-color-scheme:dark){:root:not([data-theme="light"]){')).toBe(body(':root[data-theme="dark"]{'));
  });

  it("solo se cambia en <html>: ningún contenedor puede hacerlo", () => {
    expect(css.replaceAll(/:root(:not\()?\[data-theme/g, "")).not.toContain("[data-theme");
  });

  it("la variante dark: sigue la misma regla", async () => {
    const out = (await build(["dark:p-4"])).replace(/\s+/g, "");
    expect(out).toContain(':where(:root[data-theme="dark"],:root[data-theme="dark"]*)');
    expect(out).toMatch(/@media\(prefers-color-scheme:dark\)\{[^{}]*:where\(:root:not\(\[data-theme="light"\]\)/);
  });
});

void dirname; void resolve; void readFileSync;

describe("los ejemplos de la documentación usan clases que existen", () => {
  it("Quick start", async () => {
    const mdx = readFileSync(fileURLToPath(new URL("../stories/GettingStarted.mdx", import.meta.url)), "utf8");
    const classes = [...mdx.matchAll(/class(?:Name)?="([^"]+)"/g)].flatMap((m) => m[1]!.split(/\s+/));
    expect(classes.length).toBeGreaterThan(5);
    const out = await build(classes);
    for (const c of classes) expect(out, `falta .${c}`).toContain(`.${c}`);
  });
});
