/**
 * Escala primitiva (`--scale-N`) y espaciado semántico (`--spacing-N`).
 *
 * theme.css es la fuente; este módulo describe la regla con la que se generó
 * y la usan los tests y la documentación para comprobar que nada se desvía.
 */

export interface SpacingStep {
  /** Sufijo de la clase: `p-${cls}`, `w-${cls}`, `size-${cls}`. */
  cls: string;
  /** Valor en px. */
  px: number;
}

/** 4px → "1", 2px → "0.5". Clase de Tailwind = px ÷ 4. */
export const twSuffix = (px: number): string => String(px / 4);

/**
 * Pasos de la escala primitiva, en px: 1, 2, 4, 8, 12, 16, 20, 24, 32, 36, 40,
 * 44, 48 y de ahí de 8 en 8 hasta 1440 (187 pasos). Aparte existen
 * `scale-0` y `scale-full`.
 */
export function scaleSteps(): number[] {
  const head = [1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 36, 40, 44, 48];
  const out = [...head];
  for (let px = 56; px <= 1440; px += 8) out.push(px);
  return out;
}

/** Pasos del espaciado: de 2px a 96px (el 1px es solo para bordes). */
export const SPACING_PX = [2, 4, 8, 12, 16, 20, 24, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96] as const;

export function spacingSteps(): SpacingStep[] {
  return SPACING_PX.map((px) => ({ cls: twSuffix(px), px }));
}

/** Anchos de borde de Tailwind y el paso de la escala al que corresponden. */
export const BORDER_WIDTHS = [
  { cls: "border", px: 1 },
  { cls: "border-2", px: 2 },
  { cls: "border-4", px: 4 },
  { cls: "border-8", px: 8 },
] as const;
