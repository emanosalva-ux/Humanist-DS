export interface Rgba {
  hex: string;
  alpha: number;
}

/** Lee un hex de 3, 4, 6 u 8 cifras, con o sin "#". */
export function parseColor(input: string): Rgba | undefined {
  let digits = input.trim().replace(/^#/, "").toLowerCase();
  if (!/^[0-9a-f]+$/.test(digits)) return undefined;
  if (digits.length === 3 || digits.length === 4) digits = [...digits].map((d) => d + d).join("");
  if (digits.length !== 6 && digits.length !== 8) return undefined;
  const alpha = digits.length === 8 ? Math.round((parseInt(digits.slice(6), 16) / 255) * 100) / 100 : 1;
  return { hex: `#${digits.slice(0, 6)}`, alpha };
}

/** "#202226" o "#202226 · 50%". */
export const formatColor = (c: Rgba): string => (c.alpha < 1 ? `${c.hex} · ${Math.round(c.alpha * 100)}%` : c.hex);
