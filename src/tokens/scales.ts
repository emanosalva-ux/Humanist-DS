/**
 * Escala primitiva (`--scale-N`) y espaciado semántico (`--spacing-N`).
 *
 * Los JSON son la fuente; este módulo describe la regla de sus pasos y la usan los
 * tests para comprobar que nada se desvía.
 */

export interface SpacingStep {
  /** Sufijo de la clase: `p-${cls}`, `w-${cls}`, `size-${cls}`. */
  cls: string;
  /** Valor en px. */
  px: number;
}

/** 4px → "1". Clase de Tailwind = px ÷ 4. */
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

/** Pasos del espaciado: de 4px a 96px. */
export const SPACING_PX = [4, 8, 12, 16, 20, 24, 32, 36, 40, 44, 48, 56, 64, 72, 80, 96] as const;

export function spacingSteps(): SpacingStep[] {
  return SPACING_PX.map((px) => ({ cls: twSuffix(px), px }));
}

/** Pasos de ancho y alto, en px: los que usa el espaciado desde 16 y, a partir de 56, uno cada 8 hasta 1440. */
export const sizingSteps = (): number[] => scaleSteps().filter((px) => px >= 16);
