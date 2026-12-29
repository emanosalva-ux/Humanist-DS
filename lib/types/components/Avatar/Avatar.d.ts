import { type ComponentPropsWithRef } from "react";
import { type AvatarPerson } from "../internal/avatar.js";
export type AvatarSize = "xs" | "sm" | "md" | "lg";
export interface AvatarProps extends AvatarPerson, Omit<ComponentPropsWithRef<"span">, "children" | "color"> {
    /** Tamaño: 24, 32, 40 o 48 px. */
    size?: AvatarSize;
    /** Muestra el nombre en un tooltip. Solo si no está escrito al lado. */
    showTooltip?: boolean;
}
/** Identifica a una persona en poco espacio con sus iniciales y un color. */
export declare function Avatar({ personId, firstName, lastName, size, showTooltip, className, ref, ...rest }: AvatarProps): import("react").JSX.Element | null;
