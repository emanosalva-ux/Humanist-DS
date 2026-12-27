import { useId } from "react";
import { CONTROL_CLASSES, FormField, boxClasses, focusControl, keepFocusOut, useField, type ControlProps, type FieldProps } from "../internal/FormField";

export interface InputFieldProps extends FieldProps, Omit<ControlProps<"input">, "type"> {
  /** Tipo de contenido: cambia el teclado del móvil y lo que ofrece el navegador. Para números, `inputMode`. */
  type?: "text" | "email" | "tel" | "url" | "password";
  /** Unidad de medida, al final: `kg`, `cm`. */
  unit?: string;
}

/** Recoge un dato corto, de una línea. */
export function InputField({
  label, required, info, showInfo, helper, validation = "none", type = "text", unit,
  id, disabled, readOnly, className, style, "aria-describedby": describedBy, ...rest
}: InputFieldProps) {
  const unitId = useId();
  const invalid = validation === "error";
  const { control, helperId } = useField({ id, required, helper, invalid, readOnly, describedBy: [unit && unitId, describedBy] });
  return (
    <FormField {...{ label, required, info, showInfo, helper, helperId, invalid, readOnly, className, style }} controlId={control.id}>
      <div className={`${boxClasses({ invalid, disabled, readOnly })} items-center gap-2 px-3`} aria-disabled={disabled || undefined} onMouseDown={readOnly ? keepFocusOut : focusControl}>
        <input {...rest} {...control} type={type} disabled={disabled} className={`${CONTROL_CLASSES} py-2`} />
        {unit && <span id={unitId} className="shrink-0">{unit}</span>}
      </div>
    </FormField>
  );
}
