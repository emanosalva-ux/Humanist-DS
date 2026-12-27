import { type ReactNode, type RefObject } from "react";
import { type FloatingOptions } from "./useFloating.js";
/** Dónde empieza el foco: en el menú si se abre con el mouse, o en una opción si se abre con el teclado. */
export type StartAt = "menu" | "first" | "last";
interface MenuContextValue {
    /** Id del menú principal: lo comparten sus submenús. */
    root: string;
    /** Cierra todo y devuelve el foco al botón. */
    close: () => void;
    /** El submenú abierto en este menú. */
    openSub: string | null;
    setOpenSub: (id: string | null) => void;
    /** Lo mismo, tras una espera. Otra llamada la sustituye. */
    scheduleSub: (id: string | null) => void;
    /** Anula la espera. */
    keepSub: () => void;
}
export declare const MenuContext: import("react").Context<MenuContextValue | null>;
export declare function useMenu(name: string): MenuContextValue;
/** El submenú abierto en un menú y las esperas del mouse. */
export declare function useMenuState(root: string, close: () => void, list: RefObject<HTMLElement | null>): MenuContextValue;
/** La caja del menú, o de un submenú: posición, teclado y submenú abierto. */
export declare function MenuList({ id, root, anchor, labelledBy, startAt, onEscape, close, isSub, children, onPointerEnter, ...floating }: FloatingOptions & {
    id: string;
    root: string;
    anchor: RefObject<HTMLElement | null>;
    labelledBy: string;
    startAt: StartAt | null;
    /** `Esc`, y `←` en un submenú. */
    onEscape: () => void;
    close: () => void;
    isSub?: boolean;
    onPointerEnter?: () => void;
    children: ReactNode;
}): import("react").ReactPortal;
export {};
