import { type RefObject } from "react";
/**
 * Tras un reset del formulario, el control vuelve a mostrar el valor de la app (`checked`). El navegador lo devuelve al inicial sin avisar a
 * React, y React 19 hace ese reset solo al terminar una `action`. Sin `checked` no hace nada: vale lo que ponga el navegador.
 */
export declare function useCheckedAfterReset(input: RefObject<HTMLInputElement | null>, checked: boolean | undefined, form?: string): void;
