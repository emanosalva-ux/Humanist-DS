import { createContext, useContext } from "react";

/** Lo que cada `RadioButtonItem` recibe de su `RadioButtonGroup`. */
export interface RadioButtonGroupContextValue {
  name: string;
  form?: string;
  value: string | null;
  select: (value: string) => void;
}

export const RadioButtonGroupContext = createContext<RadioButtonGroupContextValue | null>(null);

export function useRadioButtonGroup() {
  const group = useContext(RadioButtonGroupContext);
  if (!group) throw new Error("RadioButtonItem va dentro de un RadioButtonGroup");
  return group;
}
