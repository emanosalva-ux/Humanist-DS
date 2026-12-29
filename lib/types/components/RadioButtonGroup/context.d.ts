/** Lo que cada `RadioButtonItem` recibe de su `RadioButtonGroup`. */
export interface RadioButtonGroupContextValue {
    name: string;
    form?: string;
    value: string | null;
    select: (value: string) => void;
}
export declare const RadioButtonGroupContext: import("react").Context<RadioButtonGroupContextValue | null>;
export declare function useRadioButtonGroup(): RadioButtonGroupContextValue;
