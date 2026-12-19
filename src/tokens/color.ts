import { parse, wcagContrast } from "culori";
import type { Mode, ThemeModel } from "./parse-theme";

export interface RGBA {
  r: number; // 0–1
  g: number;
  b: number;
  a: number; // 0–1
}

export interface ResolvedColor extends RGBA {
  hex: string; // #rrggbb (sin alfa)
  /** Texto para mostrar: "#202226" o "#00714b · 20%". */
  label: string;
  /** Primitivo de origen si el token apunta directo a uno: "neutral-850". */
  primitive?: string;
}

const to2 = (n: number) => Math.round(Math.max(0, Math.min(1, n)) * 255).toString(16).padStart(2, "0");
export const toHex = (c: RGBA) => `#${to2(c.r)}${to2(c.g)}${to2(c.b)}`;

function parseHex(hex: string): RGBA {
  const c = parse(hex);
  if (!c || c.mode !== "rgb") throw new Error(`Color no válido: ${hex}`);
  return { r: c.r, g: c.g, b: c.b, a: c.alpha ?? 1 };
}

/**
 * Resuelve el valor de un token semántico a un color concreto en un modo.
 * Soporta var(--x) (a primitivos u otros semánticos) y
 * color-mix(in srgb, <color> N%, transparent) (N puede ser var(--alpha-N)), que son las únicas formas
 * que usa theme.css.
 */
export function resolveColor(raw: string, mode: Mode, model: ThemeModel): ResolvedColor {
  const semantic = new Map(model.tokens.map((t) => [t.cssVar, t]));
  let primitive: string | undefined;

  const resolve = (value: string, depth = 0): RGBA => {
    if (depth > 8) throw new Error(`Referencia circular en ${raw}`);
    const v = value.trim();
    const variable = v.match(/^var\((--[a-z0-9-]+)\)$/);
    if (variable) {
      const name = variable[1]!;
      if (name.startsWith("--palette-")) {
        const key = name.slice("--palette-".length);
        const hex = model.palette[key];
        if (!hex) throw new Error(`Primitivo inexistente: ${name}`);
        if (depth === 0) primitive = key;
        return parseHex(hex);
      }
      const token = semantic.get(name);
      if (!token) throw new Error(`Token inexistente: ${name}`);
      return resolve(mode === "light" ? token.light : token.dark, depth + 1);
    }
    const withAlpha = v.replace(/var\(--alpha-(\d+)\)/g, (_, n: string) => model.alpha[n] ?? `var(--alpha-${n})`);
    const mix = withAlpha.match(/^color-mix\(in srgb, (.+) (\d+(?:\.\d+)?)%, transparent\)$/);
    if (mix) {
      const base = resolve(mix[1]!, depth + 1);
      return { ...base, a: base.a * (Number(mix[2]) / 100) };
    }
    if (v.startsWith("#")) return parseHex(v);
    throw new Error(`Valor de color no soportado: ${v}`);
  };

  const rgba = resolve(raw);
  const hex = toHex(rgba);
  return {
    ...rgba,
    hex,
    primitive,
    label: rgba.a < 1 ? `${hex} · ${Math.round(rgba.a * 100)}%` : hex,
  };
}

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
