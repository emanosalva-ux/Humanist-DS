import type { ComponentPropsWithRef } from "react";
export interface RadioButtonItemProps extends Omit<ComponentPropsWithRef<"input">, "type" | "size" | "name" | "form" | "value" | "children" | "checked" | "defaultChecked" | "required" | "readOnly" | "aria-required" | "aria-label" | "aria-labelledby"> {
    /** El texto de la opción. */
    label: string;
    /** Lo que recibe la app al elegirla. */
    value: string;
    /** No se puede elegir. Si ya estaba elegida, lo sigue estando. */
    disabled?: boolean;
}
/** Una opción de `RadioButtonGroup`. Solo funciona dentro de él. */
export declare function RadioButtonItem({ label, value, onChange, className, style, ...rest }: RadioButtonItemProps): import("react").JSX.Element;
