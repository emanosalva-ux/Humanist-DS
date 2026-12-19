import { wcagContrast, wcagLuminance } from "culori";
import { describe, expect, it } from "vitest";
import { resolveColor } from "./color";
import { model } from "./load-theme.node";
import type { Mode } from "./parse-theme";

const byName = new Map(model.tokens.map((t) => [t.name, t]));
const rgb = (name: string, mode: Mode) => {
  const t = byName.get(name);
  if (!t) throw new Error(`Token inexistente en theme.css: ${name}`);
  const c = resolveColor(mode === "light" ? t.light : t.dark, mode, model);
  return { mode: "rgb" as const, r: c.r, g: c.g, b: c.b };
};
const lum = (name: string, mode: Mode) => wcagLuminance(rgb(name, mode));

/** Separación mínima del bloque con su fondo: que se vea la forma, sin ser texto. */
const MIN_SEPARATION = 1.1;
const BACKGROUNDS = ["background-page-1", "background-surface", "background-raised"];

describe("rol de carga", () => {
  for (const mode of ["light", "dark"] as const) {
    it(`background-loading-highlight es más claro que background-loading (${mode === "light" ? "claro" : "oscuro"})`, () => {
      expect(lum("background-loading-highlight", mode)).toBeGreaterThan(lum("background-loading", mode));
    });
    for (const bg of BACKGROUNDS) {
      it(`background-loading se distingue de ${bg} (${mode === "light" ? "claro" : "oscuro"}) ≥ ${MIN_SEPARATION}:1`, () => {
        const ratio = wcagContrast(rgb("background-loading", mode), rgb(bg, mode));
        expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(MIN_SEPARATION);
      });
    }
  }
});
