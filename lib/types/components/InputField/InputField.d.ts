import { type ControlProps, type FieldProps } from "../internal/FormField.js";
export interface InputFieldProps extends FieldProps, Omit<ControlProps<"input">, "type"> {
    /** Tipo de contenido: cambia el teclado del móvil y lo que ofrece el navegador. Para números, `inputMode`. */
    type?: "text" | "email" | "tel" | "url" | "password";
    /** Unidad de medida, al final: `kg`, `cm`. */
    unit?: string;
}
/** Recoge un dato corto, de una línea. */
export declare function InputField({ label, required, info, showInfo, helper, validation, type, unit, id, disabled, readOnly, className, style, "aria-describedby": describedBy, ...rest }: InputFieldProps): import("react").JSX.Element;
