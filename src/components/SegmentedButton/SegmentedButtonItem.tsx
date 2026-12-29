import type { ReactNode } from "react";
import { BUTTON_ICON_CLASSES } from "../internal/button";
import { useSegmentedButton } from "./SegmentedButton";

const BASE_CLASSES =
  "relative flex min-w-0 items-center justify-center gap-1 rounded-sm px-4 py-1 text-center text-sm font-semibold tracking-wide wrap-break-word transition-colors motion-reduce:transition-none max-sm:px-2 has-focus-visible:outline-2 has-focus-visible:outline-focus";

// El borde se dibuja encima (after): así no suma 2 px y nada se mueve al cambiar. El anillo de foco ocupa su sitio.
const SELECTED_CLASSES =
  "bg-primary text-default shadow-xs -outline-offset-1 after:pointer-events-none after:absolute after:inset-0 after:rounded-sm after:border after:border-brand has-focus-visible:after:border-transparent";

export interface SegmentedButtonItemProps {
  /** Identifica la opción. */
  value: string;
  /** Icono antes del texto. Es decorativo. */
  iconLeft?: ReactNode;
  /** El texto: una o dos palabras. */
  children: ReactNode;
}

/** Una opción de `SegmentedButton`. */
export function SegmentedButtonItem({ value, iconLeft, children }: SegmentedButtonItemProps) {
  const group = useSegmentedButton();
  const selected = group.value === value;
  return (
    <label className={`${BASE_CLASSES} ${selected ? SELECTED_CLASSES : "cursor-pointer text-secondary hover:bg-surface-hover active:text-default"}`}>
      <input
        type="radio"
        name={group.name}
        value={value}
        checked={selected}
        onChange={() => group.select(value)}
        // Lo saca del formulario que lo rodea: no se envía, `Enter` no lo manda y un reset no cambia la opción.
        form=""
        className="sr-only"
      />
      {iconLeft && <span aria-hidden="true" className={BUTTON_ICON_CLASSES}>{iconLeft}</span>}
      <span className="min-w-0">{children}</span>
    </label>
  );
}
