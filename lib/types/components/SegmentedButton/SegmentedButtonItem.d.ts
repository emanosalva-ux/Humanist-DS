import type { ReactNode } from "react";
export interface SegmentedButtonItemProps {
    /** Identifica la opción. */
    value: string;
    /** Icono antes del texto. Es decorativo. */
    iconLeft?: ReactNode;
    /** El texto: una o dos palabras. */
    children: ReactNode;
}
/** Una opción de `SegmentedButton`. */
export declare function SegmentedButtonItem({ value, iconLeft, children }: SegmentedButtonItemProps): import("react").JSX.Element;
