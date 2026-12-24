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
}
/**
 * Lo que comparten `Text` y `Heading`: corta el texto en `maxLines` líneas y, solo si
 * de verdad se corta, pone el texto completo en `title`. Un `title` propio se respeta.
 */
export declare function useMaxLines({ tag, classes, maxLines, ref, className, style, title }: Options): {
    ref: Ref<never>;
    className: string;
    style: CSSProperties | undefined;
    title: string | undefined;
};
export {};
