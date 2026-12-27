import type { ComponentPropsWithRef, JSXElementConstructor, ReactNode } from "react";
/** `button`, `a` o el componente de enlace del router de la app. */
export type ContextualMenuItemElement = "button" | "a" | JSXElementConstructor<any>;
interface ItemBaseProps<E extends ContextualMenuItemElement> {
    /** `a` con `href`, o el enlace del router, si la opción lleva a otra página. */
    as?: E;
    /** `destructive` es solo para lo que no se puede deshacer. */
    type?: "option" | "destructive";
    /** Icono antes del texto. */
    iconLeft?: ReactNode;
    /** Atajo, como en Guides/Hotkeys: `Shift+E`. Funciona con el menú abierto. */
    hotkey?: string;
    /** Deshabilitada: no se puede elegir. */
    disabled?: boolean;
    /** Qué hace al elegirla. El menú ya se ha cerrado. */
    onSelect?: () => void;
    /** El texto. */
    children: ReactNode;
}
export type ContextualMenuItemProps<E extends ContextualMenuItemElement = "button"> = ItemBaseProps<E> & (E extends "a" ? {
    href: string;
} : unknown) & Omit<ComponentPropsWithRef<E>, keyof ItemBaseProps<E> | "color" | "role" | "tabIndex" | (E extends "a" ? "href" : never)>;
/** Una acción del menú. */
export declare function ContextualMenuItem<E extends ContextualMenuItemElement = "button">(props: ContextualMenuItemProps<E>): import("react").JSX.Element;
export {};
