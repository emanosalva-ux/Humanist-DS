import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { model, THEME_PATH } from "./load-theme.node";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
/** Páginas y componentes que documentan los primitivos y por eso los nombran. */
const PRIMITIVE_DOCS = ["docs/Palette.tsx", "docs/Scale.tsx", "docs/Scales.tsx", "docs/model.ts", "docs/TokenEditor.tsx", "tokens/Scale.mdx", "guides/AddToken.mdx"];

describe("parser de theme.css", () => {
  it("lee la paleta y los tokens semánticos", () => {
    expect(Object.keys(model.palette).length).toBeGreaterThan(60);
    expect(model.palette["neutral-850"]).toBe("#202226");
    expect(model.tokens.length).toBeGreaterThan(100);
  });

  it("todo token semántico se consume por una clase, directa o indirecta", () => {
    // Directa: tiene su propia clase (`bg-surface`). Indirecta: es un ingrediente de otra variable
    // de @theme (p. ej. `--effect-shadow-*` dentro de `--shadow-md`, que se usa con `shadow-md`).
    const themeValues = [...Object.values(model.raw.theme), ...Object.values(model.raw.inline)];
    const sinConsumo = model.tokens.filter(
      (t) => t.classes.length === 0 && !themeValues.some((v) => v.includes(`var(${t.cssVar})`)),
    );
    expect(sinConsumo.map((t) => t.name), "Un token sin clase ni uso dentro de @theme no se puede aplicar").toEqual([]);
  });

  it("los dos modos definen exactamente los mismos tokens", () => {
    const light = model.tokens.length;
    const dark = model.tokens.filter((t) => t.dark).length;
    expect(dark).toBe(light);
  });

  it("lee tipografía, pesos, radios, sombras, easing y layout", () => {
    expect(model.text.map((t) => t.name)).toEqual(["xs", "sm", "base", "lg", "h1", "h2", "h3"]);
    expect(model.weights.map((w) => w.name)).toEqual(["normal", "medium", "semibold", "bold", "extrabold"]);
    expect(model.radii.map((r) => r.name)).toEqual(["xs", "sm", "md", "lg", "xl", "full"]);
    expect(model.shadows.map((s) => s.name)).toEqual(["xs", "sm", "md", "md-left", "lg"]);
    expect(model.ease.map((e) => e.name)).toEqual(["out", "in"]);
    expect(model.containers.map((c) => c.name)).toEqual([
      "content-sm", "content-md", "content-lg", "content-full", "sidebar", "sidebar-wide",
      "overlay-xs", "overlay-sm", "overlay-md", "overlay-lg", "overlay-max-height",
    ]);
  });

  it("Mobile sobrescribe tamaños (no pesos), y xs/sm/base/h3 quedan iguales", () => {
    const byName = Object.fromEntries(model.text.map((t) => [t.name, t]));
    for (const n of ["xs", "sm", "base", "h3"]) expect(byName[n]!.mobile).toBeUndefined();
    for (const n of ["lg", "h1", "h2"]) expect(byName[n]!.mobile?.size).toBeTruthy();
    for (const w of model.weights) expect(w.mobile, `font-${w.name}`).toBeUndefined();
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
        else if (/\.(css|tsx?|mdx|html|json)$/.test(entry) && path !== THEME_PATH && !entry.endsWith(".test.ts") && !PRIMITIVE_DOCS.some((f) => path.replaceAll("\\", "/").endsWith(f))) {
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
