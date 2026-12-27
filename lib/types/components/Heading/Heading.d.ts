import type { ComponentPropsWithRef } from "react";
import { type Foreground } from "../internal/foreground.js";
export type HeadingType = "h1" | "h2" | "h3";
export type HeadingElement = HeadingType | "h4" | "h5" | "h6";
export interface HeadingProps extends Omit<ComponentPropsWithRef<"h2">, "color"> {
    /** Estilo del título: cómo se ve. */
    type?: HeadingType;
    /** Etiqueta HTML: el nivel en el esquema de la página. Por defecto, la misma que `type`. */
    as?: HeadingElement;
    /** Color del texto. `inherit` toma el del elemento que lo contiene, p. ej. sobre un fondo sólido. */
    foreground?: Foreground;
    /** Líneas visibles antes de cortar con «…». Sin valor, el título no se corta. */
    maxLines?: number;
}
/** Título de pantalla, sección o subsección. */
export declare function Heading({ type, as: Tag, foreground, maxLines, ref, className, style, title, tabIndex, ...rest }: HeadingProps): import("react").JSX.Element;
