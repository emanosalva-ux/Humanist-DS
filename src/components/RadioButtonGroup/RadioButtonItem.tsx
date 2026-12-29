import type { ComponentPropsWithRef } from "react";
import { OPTION_BOX_CLASSES, OPTION_INPUT_CLASSES, Option } from "../internal/Option";
import { useRadioButtonGroup } from "./context";

export interface RadioButtonItemProps
  extends Omit<
    ComponentPropsWithRef<"input">,
    "type" | "size" | "name" | "form" | "value" | "children" | "checked" | "defaultChecked" | "required" | "readOnly" | "aria-required" | "aria-label" | "aria-labelledby"
  > {
  /** El texto de la opción. */
  label: string;
  /** Lo que recibe la app al elegirla. */
  value: string;
  /** No se puede elegir. Si ya estaba elegida, lo sigue estando. */
  disabled?: boolean;
}

/** Una opción de `RadioButtonGroup`. Solo funciona dentro de él. */
export function RadioButtonItem({ label, value, onChange, className, style, ...rest }: RadioButtonItemProps) {
  const group = useRadioButtonGroup();
  return (
    <Option label={label} className={className} style={style}>
      <input
        {...rest}
        type="radio"
        name={group.name}
        form={group.form}
        value={value}
        checked={group.value === value}
        onChange={(event) => {
          onChange?.(event);
          group.select(value);
        }}
        className={OPTION_INPUT_CLASSES}
      />
      <span aria-hidden="true" className={`${OPTION_BOX_CLASSES} rounded-full -outline-offset-1 peer-focus-visible:border-transparent`} />
      {/* Dibujado con su borde: el contraste alto de Windows quita los fondos. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto hidden size-2 rounded-full border-4 border-brand peer-checked:block" />
    </Option>
  );
}
