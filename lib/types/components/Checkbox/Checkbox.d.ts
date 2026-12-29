import { type ComponentPropsWithRef } from "react";
interface CheckboxBaseProps extends Omit<ComponentPropsWithRef<"input">, "type" | "size" | "value" | "children" | "required" | "readOnly" | "aria-required" | "aria-label" | "aria-labelledby"> {
    /** Selección parcial: algunas de las casillas que agrupa están marcadas. La decide la app. Fuera de un grupo. */
    indeterminate?: boolean;
    /** Lo que identifica la opción. Obligatorio dentro de un `CheckboxGroup`. */
    value?: string;
    /** Para «Ninguna»: al marcarla se desmarcan las demás de su grupo, y al revés. */
    exclusive?: boolean;
}
/** El texto de la opción o, si no se ve, su nombre para el lector de pantalla. */
type CheckboxName = {
    label: string;
    "aria-label"?: undefined;
    "aria-labelledby"?: undefined;
} | {
    label?: undefined;
    "aria-label": string;
    "aria-labelledby"?: undefined;
} | {
    label?: undefined;
    "aria-label"?: undefined;
    "aria-labelledby": string;
};
export type CheckboxProps = CheckboxBaseProps & CheckboxName;
/** Marca o desmarca una opción, sola o dentro de un `CheckboxGroup`. */
export declare function Checkbox({ label, value, checked, defaultChecked, indeterminate, exclusive, name, form, onChange, className, style, ref, ...rest }: CheckboxProps): import("react").JSX.Element;
export {};
