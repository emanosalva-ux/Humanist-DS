import { type ComponentPropsWithRef } from "react";
import { type FieldValidation } from "../internal/FormField.js";
/** El nombre: `label` a la vista, o `aria-label` si lo de al lado ya dice qué activa. */
type SwitchName = {
    /** Qué se activa. No cambia con el estado. */
    label: string;
    /** Qué pasa al activarlo, debajo de la etiqueta. */
    caption?: string;
    /** Resultado de guardar el cambio. */
    validation?: FieldValidation;
    /** El mensaje de error, debajo. Solo se ve con `validation="error"`. */
    helper?: string;
    "aria-label"?: undefined;
    "aria-labelledby"?: undefined;
} | ({
    label?: undefined;
    caption?: undefined;
    validation?: "none";
    helper?: undefined;
} & ({
    "aria-label": string;
    "aria-labelledby"?: undefined;
} | {
    "aria-label"?: undefined;
    "aria-labelledby": string;
}));
/** El valor lo guarda la app (`checked`) o el navegador (`defaultChecked`). Sin `checked` no hay error: la app no podría devolver el valor anterior. */
type SwitchValue = {
    checked: boolean;
    defaultChecked?: undefined;
    onChange: NonNullable<ComponentPropsWithRef<"input">["onChange"]>;
} | {
    checked?: undefined;
    defaultChecked?: boolean;
    onChange?: ComponentPropsWithRef<"input">["onChange"];
    validation?: "none";
    helper?: undefined;
};
export type SwitchProps = SwitchName & SwitchValue & Omit<ComponentPropsWithRef<"input">, "type" | "role" | "size" | "children" | "required" | "readOnly" | "checked" | "defaultChecked" | "onChange" | "aria-label" | "aria-labelledby" | "aria-checked" | "aria-invalid" | "aria-required" | "aria-readonly">;
/** Activa o desactiva una sola cosa, con efecto inmediato. */
export declare function Switch({ label, caption, validation, helper, id: ownId, checked, form, className, style, ref, onKeyDown, "aria-describedby": describedBy, ...rest }: SwitchProps): import("react").JSX.Element;
export {};
