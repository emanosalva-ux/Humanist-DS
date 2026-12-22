import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { model, THEME_PATH } from "./load-theme.node";
import { COLORS, COLOR_USES, STATUS, colorUseOf } from "./parse-theme";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
/** Páginas y componentes que documentan los primitivos y por eso los nombran. */
const PRIMITIVE_DOCS = ["docs/Scales.tsx", "docs/model.ts"];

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
    expect(model.text.map((t) => t.name)).toEqual(["xs", "sm", "base", "h1", "h2", "h3"]);
    expect(model.weights.map((w) => w.name)).toEqual(["normal", "medium", "bold", "extrabold"]);
    expect(model.radii.map((r) => r.name)).toEqual(["2xs", "xs", "sm", "md", "lg", "xl", "full"]);
    expect(model.shadows.map((s) => s.name)).toEqual(["xs", "sm", "md", "md-left", "lg"]);
    expect(model.ease.map((e) => e.name)).toEqual(["out", "in"]);
    expect(model.containers.map((c) => c.name)).toEqual([
      "content-sm", "content-md", "content-lg", "content-full", "sidebar", "sidebar-wide",
      "overlay-xs", "overlay-sm", "overlay-md", "overlay-lg", "overlay-max-height",
    ]);
  });

  it("los tamaños de texto salen de la escala minor third desde 14px, en múltiplos de 4", () => {
    const px = (rem: string) => parseFloat(rem) * 16;
    const steps = [-1, 0, 1, 2, 3, 4].map((n) => 14 * 1.2 ** n);
    for (const { name, size, lineHeight } of model.text) {
      const value = px(size);
      expect(value === 14 || value % 4 === 0, `${name}: ${value}px`).toBe(true);
      expect(px(lineHeight!) % 4, `${name}: interlineado`).toBe(0);
      expect(Math.min(...steps.map((s) => Math.abs(s - value))), `${name} está lejos de la escala`).toBeLessThan(1.1);
    }
  });
});

describe("Foundations/Colors", () => {
  it("muestra todas las secciones de uso", () => {
    const mdx = readFileSync(join(ROOT, "src/stories/foundations/Colors.mdx"), "utf8");
    expect([...mdx.matchAll(/<ColorList use="(\w+)"/g)].map((m) => m[1])).toEqual([...COLOR_USES]);
  });

  it("solo los estados y las categorías quedan fuera de la página", () => {
    const fuera = model.tokens.filter((t) => t.classes.length && t.category !== "chart" && !colorUseOf(t)).map((t) => t.name).sort();
    const esperados = [...STATUS, ...COLORS]
      .flatMap((n) => [`background-${n}`, `background-${n}-subtle`, `foreground-${n}`, `foreground-on-${n}`, `border-${n}`])
      .sort();
    expect(fuera).toEqual(esperados);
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
    // El parser (src/tokens) y las escalas de Foundations (src/docs/Scales.tsx) leen primitivos para
    // documentarlos; ningún componente ni story los usa para pintar.
    for (const dir of ["src/components", "src/docs", "src/stories", ".storybook"]) {
      try { walk(join(ROOT, dir)); } catch { /* la carpeta puede no existir aún */ }
    }
    expect(offenders, "Usa tokens semánticos; los primitivos solo se definen en theme.css").toEqual([]);
  });
});
