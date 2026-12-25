/** Resuelve los colores de theme.css a un valor concreto. Sin dependencias: también lo usa el servidor MCP, que va en un solo archivo. */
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
  const m = hex.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})([\da-f]{2})?$/i);
  if (!m) throw new Error(`Color no válido: ${hex}`);
  const [r, g, b, a] = m.slice(1).map((n) => (n === undefined ? 1 : parseInt(n, 16) / 255)) as [number, number, number, number];
  return { r, g, b, a };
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

/** El color como se escribe en CSS: `#202226` o `rgb(0 113 75 / 0.2)`. */
export function toCss(c: RGBA): string {
  if (c.a >= 1) return toHex(c);
  return `rgb(${[c.r, c.g, c.b].map((n) => Math.round(n * 255)).join(" ")} / ${Number(c.a.toFixed(2))})`;
}
