import { type ReactElement, type ReactNode } from "react";
export interface ContextualMenuProps {
    /** El `Button` o `IconButton` que lo abre. */
    trigger: ReactElement;
    /** Con qué lado del botón se alinea. */
    align?: "start" | "end";
    /** Las opciones: `ContextualMenuItem`, `ContextualMenuSubmenu` y `Divider`. */
    children: ReactNode;
}
/** Reúne acciones y enlaces secundarios en un menú que se abre desde un botón. */
export declare function ContextualMenu({ trigger, align, children }: ContextualMenuProps): import("react").JSX.Element;
