import { type ChangeEvent, type ComponentPropsWithRef, useContext, useEffect, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { Check, Minus } from "lucide-react";
import { CheckboxGroupContext } from "../CheckboxGroup/context";
import { OPTION_BOX_CLASSES, OPTION_INPUT_CLASSES, Option } from "../internal/Option";
import { useCheckedAfterReset } from "../internal/useCheckedAfterReset";

interface CheckboxBaseProps
  extends Omit<ComponentPropsWithRef<"input">, "type" | "size" | "value" | "children" | "required" | "readOnly" | "aria-required" | "aria-label" | "aria-labelledby"> {
  /** Selección parcial: algunas de las casillas que agrupa están marcadas. La decide la app. Fuera de un grupo. */
  indeterminate?: boolean;
  /** Lo que identifica la opción. Obligatorio dentro de un `CheckboxGroup`. */
  value?: string;
  /** Para «Ninguna»: al marcarla se desmarcan las demás de su grupo, y al revés. */
  exclusive?: boolean;
}

/** El texto de la opción o, si no se ve, su nombre para el lector de pantalla. */
type CheckboxName =
  | { label: string; "aria-label"?: undefined; "aria-labelledby"?: undefined }
  | { label?: undefined; "aria-label": string; "aria-labelledby"?: undefined }
  | { label?: undefined; "aria-label"?: undefined; "aria-labelledby": string };

export type CheckboxProps = CheckboxBaseProps & CheckboxName;

// Con el fondo de marca, el borde se queda: en dark el fondo solo no contrasta. El anillo va por fuera, porque encima no se vería.
const BOX_CLASSES = [
  OPTION_BOX_CLASSES,
  "rounded-2xs",
  "peer-[:not(:checked,:indeterminate)]:-outline-offset-1 peer-[:not(:checked,:indeterminate)]:peer-focus-visible:border-transparent",
  "peer-[:checked,:indeterminate]:bg-brand",
  "group-hover/option:peer-enabled:peer-[:checked,:indeterminate]:bg-brand-hover",
  "group-active/option:peer-enabled:peer-[:checked,:indeterminate]:bg-brand-pressed",
].join(" ");

// El color va aquí y no en el icono: así, en el contraste alto de Windows, el icono toma el del sistema.
const MARK_CLASSES = "pointer-events-none absolute inset-0 hidden items-center justify-center text-on-brand";

/** Marca o desmarca una opción, sola o dentro de un `CheckboxGroup`. */
export function Checkbox({
  label, value, checked, defaultChecked, indeterminate = false, exclusive = false, name, form, onChange, className, style, ref, ...rest
}: CheckboxProps) {
  const group = useContext(CheckboxGroupContext);
  if (group && value === undefined) throw new Error("Checkbox necesita `value` dentro de un CheckboxGroup");
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  // En un grupo ya lo hace el grupo.
  useCheckedAfterReset(input, group ? undefined : checked, form);

  const options = group?.options;
  useEffect(() => {
    const element = input.current!;
    options?.set(element, exclusive);
    return () => void options?.delete(element);
  }, [options, exclusive]);

  // No es un atributo de HTML, y el navegador lo quita en cada clic: se vuelve a poner para que mande la prop.
  useLayoutEffect(() => {
    input.current!.indeterminate = indeterminate;
  });

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    event.target.indeterminate = indeterminate;
    onChange?.(event);
    group?.toggle(value!, event.target.checked, exclusive);
  };

  return (
    <Option label={label} className={className} style={style}>
      <input
        {...rest}
        {...(group ? { name: group.name, form: group.form, checked: group.value.includes(value!) } : { name, form, checked, defaultChecked })}
        ref={input}
        type="checkbox"
        value={value}
        onChange={handleChange}
        className={OPTION_INPUT_CLASSES}
      />
      <span aria-hidden="true" className={BOX_CLASSES} />
      <span className={`${MARK_CLASSES} peer-[:checked:not(:indeterminate)]:flex`}><Check aria-hidden="true" className="size-3" /></span>
      <span className={`${MARK_CLASSES} peer-indeterminate:flex`}><Minus aria-hidden="true" className="size-3" /></span>
    </Option>
  );
}
