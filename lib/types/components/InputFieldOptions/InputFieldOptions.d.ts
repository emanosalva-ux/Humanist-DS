import { type ControlProps, type FieldProps } from "../internal/FormField.js";
export interface InputFieldOption {
    /** Lo que recibe la app. */
    value: string;
    /** Lo que se ve. Corto: "kg", "CC". */
    label: string;
}
export interface InputFieldOptionsProps extends FieldProps, Omit<ControlProps<"input">, "type"> {
    /** Las opciones del desplegable. */
    options: InputFieldOption[];
    /** El `value` de la opción elegida. */
    option: string;
    /** Recibe el `value` de la opción que se elige. */
    onOptionChange: (option: string) => void;
    /** Qué se elige en el desplegable: "Unidad". No se ve: es lo que dice el lector de pantalla. */
    optionsLabel: string;
}
/** Recoge un dato corto junto con una opción que lo completa, como su unidad. */
export declare function InputFieldOptions({ label, required, info, showInfo, helper, validation, options, option, onOptionChange, optionsLabel, id, disabled, readOnly, className, style, "aria-describedby": describedBy, ...rest }: InputFieldOptionsProps): import("react").JSX.Element;
