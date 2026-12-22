/**
 * Colores de texto que aceptan `Text` y `Heading`, con su clase. Un test comprueba
 * que son los `foreground` de theme.css, sin los que tienen un uso cerrado:
 * `placeholder` (campos), `action-*` (controles) y los que van sobre un fondo sólido
 * (`*-on-*` y `on-color-*`). Sobre un fondo sólido se usa `inherit`.
 *
 * Las clases van escritas enteras: Tailwind no detecta las que se arman por partes.
 */
export const FOREGROUND_CLASSES = {
  inherit: "text-inherit",
  heading: "text-heading",
  default: "text-default",
  secondary: "text-secondary",
  caption: "text-caption",
  "feedback-error": "text-feedback-error",
  "feedback-success": "text-feedback-success",
  "feedback-warning": "text-feedback-warning",
  "feedback-info": "text-feedback-info",
  "accent-primary": "text-accent-primary",
  "accent-green": "text-accent-green",
  "accent-orange": "text-accent-orange",
  "accent-gray": "text-accent-gray",
  "accent-red": "text-accent-red",
  "accent-purple": "text-accent-purple",
  "accent-blue": "text-accent-blue",
  "accent-yellow": "text-accent-yellow",
} as const;

export type Foreground = keyof typeof FOREGROUND_CLASSES;
