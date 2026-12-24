import type { ComponentPropsWithRef, ReactNode } from "react";
import { type ButtonSize, type ButtonType } from "../internal/button.js";
export interface ButtonProps extends Omit<ComponentPropsWithRef<"button">, "type"> {
    /** Jerarquía visual. No es el `type` de HTML: ese es `htmlType`. */
    type?: ButtonType;
    /** Tamaño: 28, 36 o 44 px de alto. */
    size?: ButtonSize;
    /** El `type` de HTML. `submit` envía el formulario. */
    htmlType?: "button" | "submit" | "reset";
    /** Icono antes del texto. */
    iconLeft?: ReactNode;
    /** Icono después del texto. */
    iconRight?: ReactNode;
}
/** Ejecuta una acción. */
export declare function Button({ type, size, htmlType, iconLeft, iconRight, className, children, ...rest }: ButtonProps): import("react").JSX.Element;
