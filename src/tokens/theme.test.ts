import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { model, THEME_PATH } from "./load-theme.node";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
/** Páginas y componentes que documentan los primitivos y por eso los nombran. */
const PRIMITIVE_DOCS = ["docs/Palette.tsx", "docs/Scale.tsx", "docs/Scales.tsx", "docs/model.ts", "foundations/Scale.mdx"];

describe("parser de theme.css", () => {
  it("lee la paleta y los tokens semánticos", () => {
    expect(Object.keys(model.palette).length).toBeGreaterThan(60);
    expect(model.palette["neutral-850"]).toBe("#202226");
    expect(model.tokens.length).toBeGreaterThan(100);
  });

  it("cada token tiene valor en ambos modos y su clase de Tailwind (salvo sombras)", () => {
    const sinClase = model.tokens.filter((t) => !t.name.startsWith("effect-shadow") && t.classes.length === 0);
    expect(sinClase.map((t) => t.name)).toEqual([]);
  });

  it("los dos modos definen exactamente los mismos tokens", () => {
    const light = model.tokens.length;
    const dark = model.tokens.filter((t) => t.dark).length;
    expect(dark).toBe(light);
  });

  it("lee tipografía, pesos, radios, sombras, easing y layout", () => {
    expect(model.text.map((t) => t.name)).toEqual(["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "h1", "h2"]);
    expect(model.weights.map((w) => w.name)).toEqual(["normal", "medium", "semibold", "bold", "extrabold"]);
    expect(model.radii.map((r) => r.name)).toEqual(["xs", "sm", "md", "lg", "xl", "full"]);
    expect(model.shadows.map((s) => s.name)).toEqual(["xs", "sm", "md", "md-left", "lg"]);
    expect(model.ease.map((e) => e.name)).toEqual(["out", "in"]);
    expect(model.containers.map((c) => c.name)).toEqual([
      "content-sm", "content-md", "content-lg", "content-full", "sidebar", "sidebar-wide",
      "overlay-xs", "overlay-sm", "overlay-md", "overlay-lg", "overlay-max-height",
    ]);
  });

  it("Mobile sobrescribe tamaños y pesos, y xs/sm/base quedan iguales", () => {
    const byName = Object.fromEntries(model.text.map((t) => [t.name, t]));
    for (const n of ["xs", "sm", "base"]) expect(byName[n]!.mobile).toBeUndefined();
    for (const n of ["lg", "xl", "2xl", "3xl", "4xl", "5xl", "h1", "h2"]) expect(byName[n]!.mobile?.size).toBeTruthy();
    expect(model.weights.find((w) => w.name === "medium")!.mobile).toBe("550");
    expect(model.weights.find((w) => w.name === "extrabold")!.mobile).toBeUndefined();
  });
});

describe("reglas del sistema", () => {
  it("los primitivos (--palette-*, --scale-*, --alpha-*) no se usan fuera de theme.css", () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        if (["node_modules", "storybook-static", ".git", "dist"].includes(entry)) continue;
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(css|tsx?|mdx|html|json)$/.test(entry) && path !== THEME_PATH && !entry.endsWith(".test.ts") && !PRIMITIVE_DOCS.some((f) => path.endsWith(f))) {
          if (/--(palette|scale|alpha)-/.test(readFileSync(path, "utf8"))) offenders.push(relative(ROOT, path));
        }
      }
    };
    // El parser (src/tokens) y la página de la paleta (src/docs/Palette.tsx) leen primitivos para
    // documentarlos; ningún componente ni story los usa para pintar.
    for (const dir of ["src/components", "src/docs", "src/stories", ".storybook"]) {
      try { walk(join(ROOT, dir)); } catch { /* la carpeta puede no existir aún */ }
    }
    expect(offenders, "Usa tokens semánticos; los primitivos solo se definen en theme.css").toEqual([]);
  });
});
