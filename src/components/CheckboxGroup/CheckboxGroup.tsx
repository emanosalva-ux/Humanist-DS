import { useId, useRef, useState } from "react";
import { OptionGroup, useGroupValue, type OptionGroupProps } from "../internal/OptionGroup";
import { CheckboxGroupContext } from "./context";

export interface CheckboxGroupProps extends OptionGroupProps {
  /** Las opciones marcadas, si las controla la app. */
  value?: readonly string[];
  /** Las opciones marcadas al abrir, si no las controla la app. */
  defaultValue?: readonly string[];
  /** Recibe la lista nueva. */
  onValueChange?: (value: string[]) => void;
}

const NONE: readonly string[] = [];

/** Reúne varias casillas en un campo: se puede marcar una, varias o ninguna. */
export function CheckboxGroup({ value, defaultValue = NONE, onValueChange, name, form, children, ...rest }: CheckboxGroupProps) {
  const fieldset = useRef<HTMLFieldSetElement>(null);
  const autoName = useId();
  const [options] = useState(() => new Map<HTMLInputElement, boolean>());
  const [selected, change] = useGroupValue<readonly string[]>({
    fieldset, form, value, defaultValue,
    onValueChange: onValueChange && ((next) => onValueChange([...next])),
  });

  const toggle = (changed: string, checked: boolean, exclusive: boolean) => {
    const next = selected.filter((v) => v !== changed);
    if (!checked) return change(next);
    // Una exclusiva desmarca todas las demás; cualquier otra, solo las exclusivas. Lo deshabilitado no cambia.
    const removed = new Set<string>();
    for (const [input, isExclusive] of options) if ((exclusive || isExclusive) && !input.matches(":disabled")) removed.add(input.value);
    change([...next.filter((v) => !removed.has(v)), changed]);
  };

  return (
    <OptionGroup {...rest} form={form} fieldset={fieldset}>
      <CheckboxGroupContext value={{ name: name ?? autoName, form, value: selected, options, toggle }}>{children}</CheckboxGroupContext>
    </OptionGroup>
  );
}
