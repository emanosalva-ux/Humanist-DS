/**
 * Colores de texto que aceptan `Text` y `Heading`, con su clase. Un test comprueba
 * que son los `foreground` de theme.css, sin los que tienen un uso cerrado:
 * `placeholder` (campos), los de interacción (`caption-selected`, `link`, `destructive`,
 * `disabled`) y los que van sobre un fondo de color (`on-*`). Ahí se usa `inherit`.
 *
 * Las clases van escritas enteras: Tailwind no detecta las que se arman por partes.
 */
export const FOREGROUND_CLASSES = {
  inherit: "text-inherit",
  default: "text-default",
  secondary: "text-secondary",
  caption: "text-caption",
  brand: "text-brand",
  error: "text-error",
  success: "text-success",
  warning: "text-warning",
  info: "text-info",
  green: "text-green",
  orange: "text-orange",
  gray: "text-gray",
  red: "text-red",
  purple: "text-purple",
  blue: "text-blue",
  yellow: "text-yellow",
} as const;

export type Foreground = keyof typeof FOREGROUND_CLASSES;
