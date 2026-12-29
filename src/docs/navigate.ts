import type { MouseEvent } from "react";
import { NAVIGATE_URL } from "storybook/internal/core-events";
import { addons } from "storybook/preview-api";

/**
 * `onClick` de un enlace a otra página de la documentación. La página vive en un iframe: se pide a Storybook que navegue, como hacen
 * los enlaces del MDX. Cambiar la dirección de la ventana lo recargaría, y se perdería el modo elegido en la barra.
 */
export function navigateOnClick(e: MouseEvent<HTMLAnchorElement>) {
  e.preventDefault();
  addons.getChannel().emit(NAVIGATE_URL, e.currentTarget.getAttribute("href"));
}
