import { type ComponentPropsWithRef } from "react";
import { type AvatarPerson } from "../internal/avatar.js";
export type { AvatarPerson };
export interface AvatarGroupProps extends Omit<ComponentPropsWithRef<"span">, "children" | "color" | "aria-label"> {
    /** Las personas, todas y en orden de importancia. */
    avatars: readonly AvatarPerson[];
    /** Qué son: «Responsables». No se ve; el componente le añade los nombres. */
    "aria-label": string;
}
/** Muestra quiénes participan en algo cuando no caben sus nombres. */
export declare function AvatarGroup({ avatars, "aria-label": label, className, ref, ...rest }: AvatarGroupProps): import("react").JSX.Element | null;
