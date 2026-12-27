import { type ControlProps, type FieldProps } from "../internal/FormField.js";
export interface TextAreaProps extends FieldProps, ControlProps<"textarea"> {
    /** Máximo de caracteres. No corta el texto: al pasarse, el campo queda con error. */
    maxLength?: number;
    /** El mensaje al pasarse de `maxLength`. Por defecto, "Escribe máximo 500 caracteres", con el número de `maxLength`. */
    maxLengthMessage?: string;
    /** Muestra cuántos caracteres van, si hay `maxLength`. */
    showCounter?: boolean;
    /** Muestra el botón de dictar. El dictado lo hace la app. */
    showMicrophone?: boolean;
    /** Si se está dictando. */
    dictating?: boolean;
    /** Recibe si se empieza o se deja de dictar. */
    onDictatingChange?: (dictating: boolean) => void;
    /** Qué hace el botón de dictar, para los lectores de pantalla. */
    microphoneLabel?: string;
}
/** Recoge un texto largo, de varias líneas. */
export declare function TextArea({ label, required, info, showInfo, helper: ownHelper, validation, maxLength, maxLengthMessage, showCounter, showMicrophone, dictating, onDictatingChange, microphoneLabel, id, disabled, readOnly, className, style, value, defaultValue, onChange, rows, "aria-describedby": describedBy, ...rest }: TextAreaProps): import("react").JSX.Element;
