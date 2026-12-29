import { type OptionGroupProps } from "../internal/OptionGroup.js";
export interface RadioButtonGroupProps extends OptionGroupProps {
    /** La opción elegida, si la controla la app. `null` es ninguna. */
    value?: string | null;
    /** La opción elegida al abrir, si no la controla la app. */
    defaultValue?: string;
    /** Recibe el `value` de la opción elegida. */
    onValueChange?: (value: string) => void;
}
/** Elige una sola opción entre pocas, todas a la vista. */
export declare function RadioButtonGroup({ value, defaultValue, onValueChange, name, form, children, ...rest }: RadioButtonGroupProps): import("react").JSX.Element;
