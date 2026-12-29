import { type ComponentPropsWithRef, type ReactNode, type RefObject } from "react";
import { type FieldProps } from "./FormField.js";
/** Lo que comparten `CheckboxGroup` y `RadioButtonGroup`. */
export interface OptionGroupProps extends FieldProps, Omit<ComponentPropsWithRef<"fieldset">, keyof FieldProps | "defaultValue" | "defaultChecked" | "role" | "aria-label" | "aria-labelledby" | "aria-invalid" | "aria-required"> {
    /** Deshabilita todas las opciones. El icono de información sigue funcionando. */
    disabled?: boolean;
    /** El nombre con el que se envía en un formulario. Sin él, uno automático. */
    name?: string;
    /** Las opciones. */
    children: ReactNode;
}
/** El valor del grupo, lo controle la app (`value`) o no. */
export declare function useGroupValue<T>({ fieldset, form, value, defaultValue, onValueChange }: {
    fieldset: RefObject<HTMLFieldSetElement | null>;
    form?: string;
    value: T | undefined;
    defaultValue: T;
    onValueChange?: (value: T) => void;
}): readonly [T, (next: T) => void];
/** La etiqueta, las opciones y el mensaje de error. `radio`: se anuncia como `radiogroup`, que admite obligatorio y error. */
export declare function OptionGroup({ fieldset, radio, label, required, info, showInfo, helper, validation, id, ref, className, children, "aria-describedby": describedBy, ...rest }: Omit<OptionGroupProps, "name"> & {
    fieldset: RefObject<HTMLFieldSetElement | null>;
    radio?: boolean;
}): import("react").JSX.Element;
