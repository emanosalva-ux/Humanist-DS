import { type ReactElement } from "react";
import { type TooltipPlacement } from "../internal/tooltip.js";
export type { TooltipPlacement };
export interface TooltipProps {
    /** La explicación. */
    text: string;
    /** Un título corto encima del texto. */
    title?: string;
    /** El elemento que lo abre. Tiene que poder recibir el foco, como un `IconButton`. */
    trigger: ReactElement;
    /** De qué lado aparece. Si no cabe, pasa al contrario. */
    placement?: TooltipPlacement;
}
/** Explica un elemento con un texto breve que aparece al pasar el mouse, al llegar con el teclado o al tocarlo. */
export declare function Tooltip({ text, title, trigger, placement }: TooltipProps): import("react").JSX.Element;
