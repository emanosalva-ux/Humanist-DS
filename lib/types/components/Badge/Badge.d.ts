import type { ComponentPropsWithRef, ReactNode } from "react";
import { type BadgeSize } from "../internal/BadgeText.js";
export type BadgeColor = "gray" | "blue" | "purple" | "green" | "yellow" | "orange" | "red";
interface BadgeBaseProps extends Omit<ComponentPropsWithRef<"span">, "color"> {
    /** El texto: una o dos palabras. */
    children: ReactNode;
    /** Tamaño: 24 o 28 px de alto. */
    size?: BadgeSize;
    /** Icono antes del texto. Es decorativo. */
    iconLeft?: ReactNode;
    /** Icono después del texto. Es decorativo. */
    iconRight?: ReactNode;
}
export type BadgeProps = BadgeBaseProps & ({
    /** `filled` para estados y categorías; `outline` para datos neutros, como una fecha. */
    type?: "filled";
    /** Color de acento. El mismo estado o categoría lleva siempre el mismo. */
    color?: BadgeColor;
} | {
    type: "outline";
    color?: undefined;
});
/** Marca el estado, la categoría o un dato corto de un registro. */
export declare function Badge({ children, type, color, size, iconLeft, iconRight, className, ...rest }: BadgeProps): import("react").JSX.Element;
export {};
