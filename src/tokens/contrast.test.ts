import { describe, expect, it } from "vitest";
import { contrast, resolveColor } from "./color";
import { BASES, EXEMPT, MIN, PAIRS } from "./contrast-pairs";
import { model } from "./load-theme.node";
import type { Mode } from "./parse-theme";

const byName = new Map(model.tokens.map((t) => [t.name, t]));
const get = (name: string, mode: Mode) => {
  const t = byName.get(name);
  if (!t) throw new Error(`Token inexistente en theme.css: ${name}`);
  return resolveColor(mode === "light" ? t.light : t.dark, mode, model);
};

describe("contraste WCAG AA", () => {
  for (const mode of ["light", "dark"] as const) {
    describe(mode === "light" ? "modo claro" : "modo oscuro", () => {
      for (const pair of PAIRS) {
        const label = `${pair.fg} sobre ${pair.bg}${pair.over ? ` (sobre ${pair.over})` : ""} ≥ ${MIN[pair.kind]}:1`;
        it(label, () => {
          const ratio = contrast(get(pair.fg, mode), get(pair.bg, mode), pair.over ? get(pair.over, mode) : undefined);
          const known = pair.known?.[mode];
          if (known) {
            // Fallo documentado: si ya pasa, hay que quitar la entrada de `known`.
            expect(ratio, `Ya cumple (${ratio.toFixed(2)}:1). Quita "known" de este par.`).toBeLessThan(MIN[pair.kind]);
          } else {
            expect(ratio, `${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(MIN[pair.kind]);
          }
        });
      }
    });
  }
});

describe("cobertura de la tabla de pares", () => {
  const covered = new Set(PAIRS.map((p) => p.fg));
  const mustCover = model.tokens
    .filter((t) => t.category === "foreground" || t.category === "border" || t.name === "effect-focus")
    .map((t) => t.name);

  it("todo --foreground-*, --border-* y --effect-focus está en la tabla o exento", () => {
    const missing = mustCover.filter((n) => !covered.has(n) && !(n in EXEMPT));
    expect(missing, "Agrega estos tokens a PAIRS (con su fondo) o a EXEMPT (con motivo)").toEqual([]);
  });

  it("la tabla y los exentos solo citan tokens que existen", () => {
    const names = new Set(model.tokens.map((t) => t.name));
    const used = [...PAIRS.flatMap((p) => [p.fg, p.bg, ...(p.over ? [p.over] : [])]), ...Object.keys(EXEMPT), ...BASES];
    expect(used.filter((n) => !names.has(n))).toEqual([]);
  });

  it("un token no está a la vez en la tabla y en exentos", () => {
    expect(Object.keys(EXEMPT).filter((n) => covered.has(n))).toEqual([]);
  });

  it("cada token semántico tiene valor en claro y oscuro", () => {
    expect(model.tokens.filter((t) => !t.light || !t.dark).map((t) => t.name)).toEqual([]);
  });
});
