import themeCss from "../styles/theme.css?raw";
import { lengthToPx, parseTheme, resolveScale } from "../tokens/parse-theme";

/** Modelo de tokens leído de theme.css. Se recalcula con HMR al editar el CSS. */
export const model = parseTheme(themeCss);

/**
 * Valor en px de una medida: `1rem` → `16px`, `var(--scale-16)` → `16px`.
 * Si no es una medida (p. ej. `100%`), la devuelve tal cual.
 */
export const px = (value?: string) => {
  if (!value) return "—";
  const resolved = resolveScale(value, model.scale);
  const n = lengthToPx(resolved);
  return n === undefined ? resolved : `${Number(n.toFixed(2))}px`;
};

/** Reemplaza `var(--scale-N)` por px dentro de un valor compuesto (sombras). */
export const resolve = (value: string) => resolveScale(value, model.scale);
