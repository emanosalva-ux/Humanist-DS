import { wcagContrast } from "culori";
import type { RGBA } from "./resolve-color";

export * from "./resolve-color";

/** Compone un color con transparencia sobre un fondo opaco. */
export function over(fg: RGBA, bg: RGBA): RGBA {
  const a = fg.a;
  return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
}

/** Relación de contraste WCAG entre dos colores (el primero se compone sobre `base` si es translúcido). */
export function contrast(fg: RGBA, bg: RGBA, base?: RGBA): number {
  const bgSolid = bg.a < 1 && base ? over(bg, base) : bg;
  const fgSolid = fg.a < 1 ? over(fg, bgSolid) : fg;
  const css = (c: RGBA) => ({ mode: "rgb" as const, r: c.r, g: c.g, b: c.b });
  return wcagContrast(css(fgSolid), css(bgSolid));
}
