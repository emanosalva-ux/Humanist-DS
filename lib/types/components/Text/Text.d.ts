import type { ComponentPropsWithRef } from "react";
import type { TextSize, TextWeight } from "../../tokens/type-variants.js";
import { type Foreground } from "../internal/foreground.js";
export type TextElement = "p" | "span" | "div" | "label" | "small" | "strong" | "em" | "li" | "dt" | "dd";
/** Tamaño y peso: solo las combinaciones que permite Foundations/Typography. */
type TextStyle = {
    size?: TextSize;
    weight?: undefined;
} | {
    [S in TextSize]: {
        size: S;
        weight: TextWeight<S>;
    };
}[TextSize] | {
    size?: undefined;
    weight: TextWeight<"base">;
};
interface TextBaseProps<E extends TextElement> {
    /** Etiqueta HTML. No cambia el aspecto del texto. */
    as?: E;
    /** Color del texto. `inherit` toma el del elemento que lo contiene, p. ej. sobre un fondo sólido. */
    foreground?: Foreground;
    /** Líneas visibles antes de cortar con «…». Sin valor, el texto no se corta. */
    maxLines?: number;
}
export type TextProps<E extends TextElement = "span"> = TextBaseProps<E> & TextStyle & Omit<ComponentPropsWithRef<E>, keyof TextBaseProps<E> | "size" | "weight" | "color">;
/** Texto de la interfaz con los tamaños, pesos y colores del sistema. */
export declare function Text<E extends TextElement = "span">(props: TextProps<E>): import("react").JSX.Element;
export {};
