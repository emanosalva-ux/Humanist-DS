import { type ComponentPropsWithRef, type ReactNode } from "react";
export interface TabsPanelProps extends Omit<ComponentPropsWithRef<"div">, "id" | "role" | "tabIndex" | "hidden" | "aria-label" | "aria-labelledby"> {
    /** El `value` de su pestaña. */
    value: string;
    /** El contenido. Se monta la primera vez que se abre. */
    children?: ReactNode;
}
/** El contenido de una pestaña. */
export declare function TabsPanel({ value, children, className, ...rest }: TabsPanelProps): import("react").JSX.Element;
