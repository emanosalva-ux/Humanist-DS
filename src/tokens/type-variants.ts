/**
 * Combinaciones de peso (y `underline`) que existen para cada tamaño de texto.
 * La tabla de Tamaños de la documentación muestra una fila por combinación, y
 * un test comprueba que cada tamaño y peso existe en theme.css.
 */
export interface TypeVariant {
  weight: string;
  underline?: boolean;
}

export const TYPE_VARIANTS: Record<string, TypeVariant[]> = {
  lg: [{ weight: "normal" }, { weight: "semibold" }, { weight: "bold" }],
  base: [{ weight: "normal" }, { weight: "semibold" }, { weight: "semibold", underline: true }, { weight: "bold" }],
  sm: [
    { weight: "normal" },
    { weight: "medium" },
    { weight: "medium", underline: true },
    { weight: "semibold" },
    { weight: "bold" },
  ],
  xs: [{ weight: "medium" }, { weight: "semibold" }, { weight: "bold" }],
};

export const variantClasses = (size: string, v: TypeVariant) =>
  [`text-${size}`, `font-${v.weight}`, v.underline && "underline"].filter(Boolean).join(" ");
