import type { CSSProperties, ReactNode } from "react";
/**
 * El control real: transparente, encima del dibujo y con 24 px de área. Marcarlo, el teclado y el formulario los resuelve el navegador.
 * El dibujo va justo después y cambia con `peer`.
 */
export declare const OPTION_INPUT_CLASSES = "peer absolute -top-1 -left-1 size-6 cursor-pointer appearance-none outline-none disabled:cursor-not-allowed";
/** Lo común al dibujo de la casilla y del círculo. El hover y el pressed responden también sobre el texto. */
export declare const OPTION_BOX_CLASSES: string;
/** Una opción de `Checkbox` o de `RadioButtonItem`: el control de 16 px (`children`) y su texto. */
export declare function Option({ label, className, style, children }: {
    label?: string;
    className?: string;
    style?: CSSProperties;
    children: ReactNode;
}): import("react").JSX.Element;
