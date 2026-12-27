import { type ComponentPropsWithRef, type ReactNode } from "react";
export interface BadgeFilterProps extends Omit<ComponentPropsWithRef<"span">, "color"> {
    /** El filtro o el orden, con su valor: «Estado: Vencida». */
    children: ReactNode;
    /** Si es un filtro o un orden. Cambia el icono. */
    type?: "filter" | "sort";
    /** Qué hace la ×. La app quita el filtro o el orden y actualiza los resultados. */
    onRemove: () => void;
    /** El nombre de la × para los lectores de pantalla. Detrás se lee el texto. */
    removeLabel?: string;
}
/** Muestra un filtro o un orden aplicado, con una × para quitarlo. */
export declare function BadgeFilter({ children, type, onRemove, removeLabel, className, ...rest }: BadgeFilterProps): import("react").JSX.Element;
