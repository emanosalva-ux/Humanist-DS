import { type ComponentPropsWithRef, type ReactNode } from "react";
import { type ButtonSize, type ButtonType } from "../internal/button.js";
export interface IconButtonProps extends Omit<ComponentPropsWithRef<"button">, "type" | "children" | "aria-label"> {
    /** El icono. */
    icon: ReactNode;
    /** Qué hace el botón. Obligatorio: lo dice el lector de pantalla y se ve en un tooltip. */
    "aria-label": string;
    /** Jerarquía visual. No es el `type` de HTML: ese es `htmlType`. */
    type?: ButtonType;
    /** Tamaño: 28, 36 o 44 px de lado. */
    size?: ButtonSize;
    /** El `type` de HTML. `submit` envía el formulario. */
    htmlType?: "button" | "submit" | "reset";
}
/** Ejecuta una acción con solo un icono. */
export declare function IconButton({ icon, type, size, htmlType, className, ref, ...rest }: IconButtonProps): import("react").JSX.Element;
