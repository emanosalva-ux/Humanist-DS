/** Lo que cada `Checkbox` recibe de su `CheckboxGroup`. */
export interface CheckboxGroupContextValue {
    name: string;
    form?: string;
    value: readonly string[];
    /** Las casillas del grupo y si son exclusivas: así se sabe a cuáles desmarcar. */
    options: Map<HTMLInputElement, boolean>;
    toggle: (value: string, checked: boolean, exclusive: boolean) => void;
}
export declare const CheckboxGroupContext: import("react").Context<CheckboxGroupContextValue | null>;
