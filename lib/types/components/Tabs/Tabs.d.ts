import { type ComponentPropsWithRef, type ReactNode } from "react";
/** Qué agrupan las pestañas: "Datos del usuario". */
type TabsName = {
    "aria-label": string;
    "aria-labelledby"?: string;
} | {
    "aria-label"?: string;
    "aria-labelledby": string;
};
type TabsPanelsProps = {
    /** `panels` cambia el contenido; `links`, si cada pestaña es una ruta. */
    type?: "panels";
    /** Las pestañas: `TabsItem`. */
    items: ReactNode;
    /** Los paneles: un `TabsPanel` por pestaña. */
    children?: ReactNode;
    /** Avisa al elegir otra. */
    onValueChange?: (value: string) => void;
} & ({
    /** La elegida, si la controla la app. */
    value: string;
    defaultValue?: undefined;
} | {
    value?: undefined;
    /** La elegida al entrar. */
    defaultValue: string;
}) & TabsName & Omit<ComponentPropsWithRef<"div">, "children" | "defaultValue" | "role" | "aria-label" | "aria-labelledby">;
type TabsLinksProps = {
    type: "links";
    items: ReactNode;
    children?: undefined;
    value?: undefined;
    defaultValue?: undefined;
    onValueChange?: undefined;
} & TabsName & Omit<ComponentPropsWithRef<"nav">, "children" | "defaultValue" | "role" | "aria-label" | "aria-labelledby">;
export type TabsProps = TabsPanelsProps | TabsLinksProps;
/** Organiza en pestañas secciones de contenido relacionadas y muestra una cada vez. */
export declare function Tabs(props: TabsProps): import("react").JSX.Element;
export {};
