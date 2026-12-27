/**
 * Los colores del ejemplo de contraste de Accessibility, sobre `background-surface`. Un test comprueba que en los dos modos
 * `good` llega al mínimo y `bad` no.
 */
import { contrast, resolveColor } from "../tokens/color";
import { MIN } from "../tokens/contrast-pairs";
import type { Mode, ThemeModel } from "../tokens/parse-theme";

export const CONTRAST_EXAMPLE = { good: "foreground-caption", bad: "foreground-disabled", min: MIN.text } as const;

/** El contraste de un color sobre el fondo del ejemplo: 4.52. */
export function exampleRatio(token: string, mode: Mode, model: ThemeModel): number {
  const color = (name: string) => resolveColor(`var(--${name})`, mode, model);
  return contrast(color(token), color("background-surface"));
}
