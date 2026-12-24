import type { ComponentPropsWithRef } from "react";
import type { MonoSize } from "../../tokens/type-variants.js";
import type { TextElement } from "../Text/Text.js";
import { type Foreground } from "../internal/foreground.js";
interface TextMonoBaseProps<E extends TextElement> {
    /** Etiqueta HTML. No cambia el aspecto del texto. */
    as?: E;
    /** Tamaño del texto. El peso es siempre normal. */
    size?: MonoSize;
    /** Color del texto. `inherit` toma el del elemento que lo contiene. */
    foreground?: Foreground;
    /** Líneas visibles antes de cortar con «…». Sin valor, el texto no se corta. */
    maxLines?: number;
}
export type TextMonoProps<E extends TextElement = "span"> = TextMonoBaseProps<E> & Omit<ComponentPropsWithRef<E>, keyof TextMonoBaseProps<E> | "color">;
/** Identificadores y códigos, en la fuente mono y con peso normal. */
export declare function TextMono<E extends TextElement = "span">(props: TextMonoProps<E>): import("react").JSX.Element;
export {};
