import { type ReactNode, type RefObject } from "react";
export type BadgeSize = "sm" | "md";
/**
 * El texto de `Badge` y `BadgeFilter`: una línea que, si no cabe, se corta con «…» y se ve entera en un tooltip. Entonces recibe el
 * foco, y el anillo lo dibuja el badge. `focusFrom`: un botón del propio badge cuyo foco también lo muestra.
 */
export declare function BadgeText({ size, id, focusFrom, children }: {
    size: BadgeSize;
    id?: string;
    focusFrom?: RefObject<HTMLElement | null>;
    children: ReactNode;
}): import("react").JSX.Element;
