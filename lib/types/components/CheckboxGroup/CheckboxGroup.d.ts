import { type OptionGroupProps } from "../internal/OptionGroup.js";
export interface CheckboxGroupProps extends OptionGroupProps {
    /** Las opciones marcadas, si las controla la app. */
    value?: readonly string[];
    /** Las opciones marcadas al abrir, si no las controla la app. */
    defaultValue?: readonly string[];
    /** Recibe la lista nueva. */
    onValueChange?: (value: string[]) => void;
}
/** Reúne varias casillas en un campo: se puede marcar una, varias o ninguna. */
export declare function CheckboxGroup({ value, defaultValue, onValueChange, name, form, children, ...rest }: CheckboxGroupProps): import("react").JSX.Element;
