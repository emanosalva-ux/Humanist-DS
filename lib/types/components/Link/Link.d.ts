import type { ComponentPropsWithRef, JSXElementConstructor, ReactNode } from "react";
/** `a`, o el componente de enlace del router de la app. */
export type LinkElement = "a" | JSXElementConstructor<any>;
export type LinkForeground = "link" | "inherit";
interface LinkBaseProps<E extends LinkElement> {
    /** `a`, o el componente de enlace del router de la app: así cambia de página sin recargarla. No cambia el aspecto. */
    as?: E;
    /** Abre otra pestaña. Añade un icono y lo avisa a los lectores de pantalla. */
    external?: boolean;
    /** Color. `inherit` toma el del elemento que lo contiene, p. ej. sobre un fondo sólido. */
    foreground?: LinkForeground;
    /** El texto: dice a dónde lleva. */
    children: ReactNode;
}
export type LinkProps<E extends LinkElement = "a"> = LinkBaseProps<E> & (E extends "a" ? {
    href: string;
} : unknown) & Omit<ComponentPropsWithRef<E>, keyof LinkBaseProps<E> | "color" | (E extends "a" ? "href" : never)>;
/** Lleva a otra página, a otra parte de la misma o a un sitio externo. */
export declare function Link<E extends LinkElement = "a">(props: LinkProps<E>): import("react").JSX.Element;
export {};
