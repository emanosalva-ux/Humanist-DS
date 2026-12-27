import { type RefObject } from "react";
export type TooltipPlacement = "top" | "bottom" | "left" | "right";
/** Dentro del `trigger` de un `Tooltip`: ahí no sale otro con el nombre del botón o el texto cortado. */
export declare const InsideTooltip: import("react").Context<boolean>;
/** Lo que comparten todos los tooltips: cuándo se abre, dónde se coloca y la caja (`layer`). `on` son sus reacciones a cada evento. */
export declare function useTooltip(anchor: RefObject<HTMLElement | null>, { text, title, placement }: {
    text: string;
    title?: string;
    placement?: TooltipPlacement;
}): {
    on: {
        enter: (pointerType: string) => void;
        leave: (pointerType: string) => void;
        down: (pointerType: string) => void;
        focus: (element: Element) => void;
        blur: () => void;
        click: () => void;
        close: () => void;
    };
    layer: false | import("react").ReactPortal;
};
/**
 * El tooltip que un componente muestra solo: el nombre de un `IconButton` o un texto cortado. No se añade a lo que dice el lector de
 * pantalla, porque ya lo lee.
 *
 * Si el elemento es interactivo o está dentro de uno, sale con el foco de ese, y pulsarlo lo cierra: el clic es para su acción.
 * Si no, `focusable` dice que el elemento tiene que recibir el foco por sí mismo.
 */
export declare function useAutoTooltip(element: RefObject<HTMLElement | null>, text: string | undefined, focusFrom?: RefObject<HTMLElement | null>): {
    focusable: boolean;
    tooltip: false | import("react").ReactPortal;
};
