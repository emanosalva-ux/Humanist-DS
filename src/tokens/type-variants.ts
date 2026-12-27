/**
 * Combinaciones de peso que existen para cada tamaño de texto. `underline` no es
 * parte de ningún estilo: se añade aparte sobre cualquiera.
 * La tabla de Tamaños de la documentación muestra una fila por combinación, y
 * un test comprueba que cada tamaño y peso existe en theme.css.
 */
export interface TypeVariant {
  weight: string;
}

const VARIANTS = {
  base: [{ weight: "normal" }, { weight: "bold" }],
  sm: [{ weight: "normal" }, { weight: "semibold" }, { weight: "bold" }],
  xs: [{ weight: "medium" }, { weight: "semibold" }, { weight: "bold" }],
} as const satisfies Record<string, readonly TypeVariant[]>;

/** `semibold` es solo para el texto de botones y badges; el resto son de párrafo. */
export const isLabelVariant = (v: TypeVariant) => v.weight === "semibold";

export const TYPE_VARIANTS: Record<string, readonly TypeVariant[]> = VARIANTS;

/** Tamaños de texto y, para cada uno, sus pesos: los tipos que usa el componente `Text`. */
export type TextSize = keyof typeof VARIANTS;
export type TextWeight<S extends TextSize = TextSize> = (typeof VARIANTS)[S][number]["weight"];

/** `semibold` lleva además su interletrado. */
export const variantClasses = (size: string, v: TypeVariant) =>
  `text-${size} font-${v.weight}${isLabelVariant(v) ? " tracking-wide" : ""}`;

/** Tamaños de la fuente mono, que usa `TextMono`. Siempre en peso normal. */
export const MONO_SIZES = ["base", "sm"] as const satisfies readonly TextSize[];
export type MonoSize = (typeof MONO_SIZES)[number];
