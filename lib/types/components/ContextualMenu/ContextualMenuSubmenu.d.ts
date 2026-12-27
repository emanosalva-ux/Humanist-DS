import { type ReactNode } from "react";
export interface ContextualMenuSubmenuProps {
    /** El texto de la opción que lo abre. */
    label: string;
    /** Icono antes del texto. */
    iconLeft?: ReactNode;
    /** Deshabilitado: no se puede abrir. */
    disabled?: boolean;
    /** Las opciones del submenú. */
    children: ReactNode;
}
/** Una opción que abre otro menú al lado. */
export declare function ContextualMenuSubmenu({ label, iconLeft, disabled, children }: ContextualMenuSubmenuProps): import("react").JSX.Element;
