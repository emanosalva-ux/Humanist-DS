import { ChevronsUpDown } from "lucide-react";
import { Icon } from "../Icon/Icon";
import { CONTROL_CLASSES, FormField, boxClasses, focusControl, keepFocusOut, useField, type ControlProps, type FieldProps } from "../internal/FormField";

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
export function InputFieldOptions({
  label, required, info, showInfo, helper, validation = "none", options, option, onOptionChange, optionsLabel,
  id, disabled, readOnly, className, style, "aria-describedby": describedBy, ...rest
}: InputFieldOptionsProps) {
  const invalid = validation === "error";
  const { control, helperId } = useField({ id, required, helper, invalid, readOnly, describedBy: [describedBy] });
  return (
    <FormField {...{ label, required, info, showInfo, helper, helperId, invalid, readOnly, className, style }} controlId={control.id}>
      <div className={`${boxClasses({ invalid, disabled, readOnly })} items-center gap-2 py-1 pr-1 pl-3`} aria-disabled={disabled || undefined} onMouseDown={readOnly ? keepFocusOut : focusControl}>
        <input {...rest} {...control} type="text" disabled={disabled} className={`${CONTROL_CLASSES} py-1`} />
        <span className="relative inline-flex shrink-0 items-center">
          <select
            aria-label={optionsLabel}
            value={option}
            disabled={disabled || readOnly}
            onChange={(event) => onOptionChange(event.target.value)}
            className="appearance-none rounded-2xs transition-colors motion-reduce:transition-none py-1 pr-8 pl-2 enabled:cursor-pointer enabled:hover:bg-secondary-hover focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed *:bg-raised *:text-default"
          >
            {options.map(({ value, label: text }) => <option key={value} value={value}>{text}</option>)}
          </select>
          <Icon icon={<ChevronsUpDown />} className="pointer-events-none absolute right-2" />
        </span>
      </div>
    </FormField>
  );
}
