import { useId, useRef } from "react";
import { OptionGroup, useGroupValue, type OptionGroupProps } from "../internal/OptionGroup";
import { RadioButtonGroupContext } from "./context";

export interface RadioButtonGroupProps extends OptionGroupProps {
  /** La opción elegida, si la controla la app. `null` es ninguna. */
  value?: string | null;
  /** La opción elegida al abrir, si no la controla la app. */
  defaultValue?: string;
  /** Recibe el `value` de la opción elegida. */
  onValueChange?: (value: string) => void;
}

/** Elige una sola opción entre pocas, todas a la vista. */
export function RadioButtonGroup({ value, defaultValue, onValueChange, name, form, children, ...rest }: RadioButtonGroupProps) {
  const fieldset = useRef<HTMLFieldSetElement>(null);
  // El navegador trata como un solo grupo los radios con el mismo nombre: cada grupo necesita el suyo.
  const autoName = useId();
  const [selected, select] = useGroupValue<string | null>({
    fieldset, form, value, defaultValue: defaultValue ?? null,
    onValueChange: (next) => next !== null && onValueChange?.(next),
  });
  return (
    <OptionGroup {...rest} form={form} fieldset={fieldset} radio>
      <RadioButtonGroupContext value={{ name: name ?? autoName, form, value: selected, select }}>{children}</RadioButtonGroupContext>
    </OptionGroup>
  );
}
