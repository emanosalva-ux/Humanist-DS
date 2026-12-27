import { type ControlProps, type FieldProps } from "../internal/FormField.js";
export type InputOtpLayout = "6" | "3-3" | "2-2-2";
export interface InputOtpProps extends FieldProps, Omit<ControlProps<"input">, "type" | "value" | "defaultValue" | "placeholder"> {
    /** Cómo se agrupan los seis dígitos. Como en el mensaje que recibe la persona. */
    layout?: InputOtpLayout;
    /** El código, solo con dígitos. */
    value?: string;
    /** El código inicial, si la app no controla `value`. */
    defaultValue?: string;
}
/**
 * Recoge un código de verificación de seis dígitos.
 *
 * Es un solo `input` transparente sobre las casillas, que son un dibujo: así se puede pegar el código, el móvil lo
 * ofrece al recibirlo y el lector de pantalla lee un campo, no seis.
 */
export declare function InputOtp({ label, required, info, showInfo, helper, validation, layout, id, disabled, readOnly, className, style, value, defaultValue, onChange, onSelect, onBlur, onPaste, onKeyDown, onClick, "aria-describedby": describedBy, ...rest }: InputOtpProps): import("react").JSX.Element;
