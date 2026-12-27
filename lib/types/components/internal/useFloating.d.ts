import { type RefObject } from "react";
export interface FloatingOptions {
    /** `bottom`: debajo del elemento, o encima si no cabe. `side`: al lado, a la derecha o a la izquierda. */
    placement: "bottom" | "side";
    /** Con `bottom`, qué lado se alinea. */
    align?: "start" | "end";
}
/**
 * Coloca una capa flotante junto al elemento que la abre, sin que se salga de la ventana, y la mueve con él.
 * `box` es la caja con `position: fixed`; `scroller`, lo que se desplaza dentro si no cabe entero.
 */
export declare function useFloating(anchor: RefObject<HTMLElement | null>, box: RefObject<HTMLElement | null>, scroller: RefObject<HTMLElement | null>, { placement, align }: FloatingOptions): void;
