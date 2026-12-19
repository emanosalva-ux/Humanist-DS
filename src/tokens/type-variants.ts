/**
 * Combinaciones de peso que existen para cada tamaño de texto. `underline` no es
 * parte de ningún estilo: se añade aparte sobre cualquiera.
 * La tabla de Tamaños de la documentación muestra una fila por combinación, y
 * un test comprueba que cada tamaño y peso existe en theme.css.
 */
export interface TypeVariant {
  weight: string;
}

export const TYPE_VARIANTS: Record<string, TypeVariant[]> = {
  lg: [{ weight: "normal" }, { weight: "semibold" }, { weight: "bold" }],
  base: [{ weight: "normal" }, { weight: "semibold" }, { weight: "bold" }],
  sm: [
    { weight: "normal" },
    { weight: "medium" },
    { weight: "semibold" },
    { weight: "bold" },
  ],
  xs: [{ weight: "medium" }, { weight: "semibold" }, { weight: "bold" }],
};

export const variantClasses = (size: string, v: TypeVariant) =>
  `text-${size} font-${v.weight}`;
