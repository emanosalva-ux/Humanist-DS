import type { ComponentPropsWithRef, CSSProperties, MouseEvent, ReactNode } from "react";
/** Lo que comparten los campos de formulario: etiqueta, mensaje, estados y foco. */
export type FieldValidation = "none" | "error";
/** Props que tienen todos los campos. */
export interface FieldProps {
    /** Dice qué es el campo. Siempre visible: el placeholder no la sustituye. */
    label: string;
    /** Obligatorio: añade el asterisco y lo avisa a los lectores de pantalla. La app comprueba si está vacío. */
    required?: boolean;
    /** El mensaje de error, bajo el campo: qué pasó y cómo corregirlo. Solo se ve con `validation="error"`. */
    helper?: string;
    /** Explica el campo en un tooltip, desde un icono junto a la etiqueta. */
    info?: string;
    /** Muestra el icono de información. Necesita `info`. */
    showInfo?: boolean;
    /** Resultado de la validación. */
    validation?: FieldValidation;
}
/** Atributos de HTML que pasan al control. Los de ARIA que faltan los pone el campo. */
export type ControlProps<E extends "input" | "textarea"> = Omit<ComponentPropsWithRef<E>, keyof FieldProps | "size" | "children" | "maxLength" | "aria-label" | "aria-labelledby" | "aria-invalid" | "aria-required">;
/** Une el control con su etiqueta y sus textos. `describedBy`: otros textos que lo describen, como la unidad. */
export declare function useField({ id: ownId, required, helper, invalid, readOnly, describedBy }: {
    id?: string;
    required?: boolean;
    helper?: string;
    invalid: boolean;
    readOnly?: boolean;
    describedBy: (string | false | undefined)[];
}): {
    helperId: string;
    control: {
        "aria-required": true | undefined;
        "aria-invalid": true | undefined;
        "aria-describedby": string | undefined;
        readOnly?: true | undefined;
        tabIndex?: number | undefined;
        autoFocus?: boolean | undefined;
        id: string;
    };
};
/** La fila de la etiqueta: el texto (`children`), el asterisco y el icono de información. `as="span"` dentro de un `legend`, que no admite un `div`. */
export declare function FieldHeader({ as: Tag, label, required, info, showInfo, children }: Pick<FieldProps, "label" | "required" | "info" | "showInfo"> & {
    as?: "div" | "span";
    children: ReactNode;
}): import("react").JSX.Element;
/** El mensaje de error. El contenedor siempre está en la página: así se anuncia el mensaje que aparece después. */
export declare function FieldMessage({ id, children }: {
    id: string;
    children?: ReactNode;
}): import("react").JSX.Element;
/** La etiqueta arriba, el control y el mensaje debajo. `aside`: lo que va a la derecha del mensaje, como un contador. */
export declare function FormField({ controlId, helperId, label, required, info, showInfo, helper, aside, invalid, readOnly, className, style, children }: {
    controlId: string;
    helperId: string;
    label: string;
    required?: boolean;
    info?: string;
    showInfo?: boolean;
    helper?: string;
    aside?: ReactNode;
    invalid: boolean;
    readOnly?: boolean;
    className?: string;
    style?: CSSProperties;
    children: ReactNode;
}): import("react").JSX.Element;
/** La caja del campo. El borde se dibuja encima (after): así no suma 2 px y mide lo mismo que un botón. */
export declare function boxClasses({ invalid, disabled, readOnly }: {
    invalid: boolean;
    disabled?: boolean;
    readOnly?: boolean;
}): string;
export declare const CONTROL_CLASSES = "min-w-0 flex-1 outline-none placeholder:text-placeholder read-only:cursor-default disabled:cursor-not-allowed read-only:placeholder:text-inherit";
/** Pulsar cualquier parte de la caja, como la unidad o el margen, lleva el foco al control. */
export declare function focusControl(event: MouseEvent<HTMLElement>): void;
/** En solo lectura, pulsar el campo no pone el cursor dentro. */
export declare function keepFocusOut(event: MouseEvent<HTMLElement>): void;
