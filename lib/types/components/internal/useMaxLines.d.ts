import { type CSSProperties, type Ref } from "react";
interface Options {
    /** Etiqueta que se pinta: si cambia, el elemento es otro. */
    tag: string;
    /** Clases del componente, sin las del corte. */
    classes: string;
    maxLines?: number;
    ref?: Ref<HTMLElement>;
    className?: string;
    style?: CSSProperties;
    title?: string;
    tabIndex?: number;
}
/**
 * Lo que comparten `Text`, `Heading` y `TextMono`: corta el texto en `maxLines` líneas y, solo si de verdad se corta, lo muestra
 * entero en un tooltip. Entonces el texto recibe el foco, salvo dentro de algo que ya lo recibe. Con un `title` propio no hay tooltip.
 */
export declare function useMaxLines({ tag, classes, maxLines, ref, className, style, title, tabIndex }: Options): {
    props: {
        ref: Ref<never>;
        className: string;
        style: CSSProperties | undefined;
        title: string | undefined;
        tabIndex: number | undefined;
    };
    tooltip: false | import("react").ReactPortal;
};
export {};
