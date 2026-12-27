import type { ComponentPropsWithRef } from "react";
export interface DividerProps extends Omit<ComponentPropsWithRef<"hr">, "children" | "color"> {
    /** Hacia dónde va la línea. `vertical` toma el alto de la fila en la que está. */
    orientation?: "horizontal" | "vertical";
    /** Grosor: 1, 2 o 4 px. */
    size?: "sm" | "md" | "lg";
}
/** Una línea que separa grupos de contenido. */
export declare function Divider({ orientation, size, className, ...rest }: DividerProps): import("react").JSX.Element;
