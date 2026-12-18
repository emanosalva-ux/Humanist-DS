/**
 * Escalas de espaciado y medidas de Figma (colecciones `spacing` y `dimension`).
 * No son tokens nuevos de código: coinciden con la escala por defecto de
 * Tailwind (múltiplos de 4px), así que la clase es px ÷ 4.
 */

export interface Step {
  /** Nombre en Figma, p. ej. `space/level-7` o `dimension/size-9`. */
  figma: string;
  px: number;
  /** Sufijo de la clase de Tailwind: `p-${cls}`, `w-${cls}`, `size-${cls}`. */
  cls: string;
}

/** 4px → "1", 2px → "0.5", 1px → "px". */
export const twSuffix = (px: number): string => (px === 1 ? "px" : String(px / 4));

/** space/level-N: 4·N hasta el 6; de ahí 32 + 4 por paso hasta el 11; desde el 12, 56 + 8 por paso. */
export function spaceLevels(): Step[] {
  const out: Step[] = [];
  for (let n = 1; n <= 85; n++) {
    const px = n <= 6 ? 4 * n : n <= 11 ? 32 + 4 * (n - 7) : 56 + 8 * (n - 12);
    out.push({ figma: `space/level-${n}`, px, cls: twSuffix(px) });
  }
  return out;
}

/** dimension/size-N: 1, 2, 4, 8, 12, 16, 20, 24, luego igual que `space` desde el 9 (32) hasta el 187 (1440). */
export function dimensionSizes(): Step[] {
  const head = [1, 2, 4, 8, 12, 16, 20, 24, 32, 36, 40, 44, 48];
  const out: Step[] = [];
  for (let n = 1; n <= 187; n++) {
    const px = head[n - 1] ?? 56 + 8 * (n - 14);
    out.push({ figma: `dimension/size-${n}`, px, cls: twSuffix(px) });
  }
  return out;
}
