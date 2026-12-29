import type { ComponentPropsWithRef, JSXElementConstructor, ReactNode } from "react";
/** `a`, o el componente de enlace del router de la app. */
export type TabsItemElement = "a" | JSXElementConstructor<any>;
type TabsItemPanelProps = {
    /** El nombre de la pestaña. */
    children: ReactNode;
    /** La une con su `TabsPanel`. */
    value: string;
    /** No se puede elegir. */
    disabled?: boolean;
    as?: undefined;
    selected?: undefined;
} & Omit<ComponentPropsWithRef<"button">, "children" | "value" | "disabled" | "type" | "id" | "role" | "tabIndex" | "aria-selected" | "aria-controls">;
interface TabsItemLinkBaseProps<E extends TabsItemElement> {
    /** El nombre de la pestaña. */
    children: ReactNode;
    /** Con `type="links"`: `a`, o el componente de enlace del router. */
    as?: E;
    /** Con `type="links"`: es la ruta actual. */
    selected?: boolean;
    value?: undefined;
    disabled?: undefined;
}
type TabsItemLinkProps<E extends TabsItemElement> = TabsItemLinkBaseProps<E> & (E extends "a" ? {
    href: string;
} : unknown) & Omit<ComponentPropsWithRef<E>, keyof TabsItemLinkBaseProps<E> | "color" | "aria-current" | (E extends "a" ? "href" : never)>;
export type TabsItemProps<E extends TabsItemElement = "a"> = TabsItemPanelProps | TabsItemLinkProps<E>;
/** Una pestaña de `Tabs`. */
export declare function TabsItem<E extends TabsItemElement = "a">(props: TabsItemProps<E>): import("react").JSX.Element;
export {};
