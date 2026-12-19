/**
 * Estilos de texto del diseño y su clase en código. Son los únicos estilos que
 * existen hoy; un test comprueba que cada tamaño y peso existe en theme.css.
 * `underline` indica que el estilo añade la clase `underline`.
 */
export interface TypeStyleMap {
  style: string;
  size: string;
  weight?: string;
  underline?: boolean;
}

const body = (group: string, size: string, weights: Array<[string, string, boolean?]>): TypeStyleMap[] =>
  weights.map(([label, weight, underline]) => ({ style: `body/${group}/${label}`, size, weight, underline }));

export const TYPE_STYLES: TypeStyleMap[] = [
  { style: "heading/H1", size: "h1" },
  { style: "heading/H2", size: "h2" },
  ...body("lg", "lg", [["regular", "normal"], ["semibold", "semibold"], ["bold", "bold"]]),
  ...body("md", "base", [["regular", "normal"], ["semibold", "semibold"], ["semibold Underline", "semibold", true], ["bold", "bold"]]),
  ...body("sm", "sm", [["regular", "normal"], ["medium", "medium"], ["Medium Underline", "medium", true], ["semibold", "semibold"], ["bold", "bold"]]),
  ...body("xsm", "xs", [["medium", "medium"], ["semibold", "semibold"], ["bold", "bold"]]),
];

export const classesOf = (t: TypeStyleMap) =>
  [`text-${t.size}`, t.weight && `font-${t.weight}`, t.underline && "underline"].filter(Boolean).join(" ");
