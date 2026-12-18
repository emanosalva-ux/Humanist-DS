import themeCss from "../styles/theme.css?raw";
import { parseTheme } from "../tokens/parse-theme";

/** Modelo de tokens leído de theme.css. Se recalcula con HMR al editar el CSS. */
export const model = parseTheme(themeCss);

export const px = (rem?: string) => {
  if (!rem) return "—";
  const m = rem.match(/^(-?[\d.]+)rem$/);
  return m ? `${Number((Number(m[1]) * 16).toFixed(2))}px` : rem;
};
