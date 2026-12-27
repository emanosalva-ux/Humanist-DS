import type { ComponentPropsWithRef, ReactNode } from "react";
import { type Foreground } from "../internal/foreground.js";
export type IconSize = "sm" | "md" | "lg";
export interface IconProps extends Omit<ComponentPropsWithRef<"span">, "children" | "color" | "role" | "aria-hidden" | "aria-label"> {
    /** El icono, de Lucide. */
    icon: ReactNode;
    /** Tamaño: 16, 20 o 24 px de lado. */
    size?: IconSize;
    /** Color del icono. `inherit` toma el del texto que lo rodea. */
    foreground?: Foreground;
    /** Qué significa el icono, solo si informa sin un texto al lado. Sin él, los lectores de pantalla lo ignoran. */
    "aria-label"?: string;
}
/** Un icono suelto, con los tamaños y los colores del sistema. */
export declare function Icon({ icon, size, foreground, "aria-label": label, className, ...rest }: IconProps): import("react").JSX.Element;
