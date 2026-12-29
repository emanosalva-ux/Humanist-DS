import { type ComponentPropsWithRef, type ReactNode, type RefObject, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { copy } from "../../copy";
import { Text } from "../Text/Text";
import { FieldHeader, FieldMessage, useField, type FieldProps } from "./FormField";

/** Lo que comparten `CheckboxGroup` y `RadioButtonGroup`. */
export interface OptionGroupProps
  extends FieldProps,
    Omit<ComponentPropsWithRef<"fieldset">, keyof FieldProps | "defaultValue" | "defaultChecked" | "role" | "aria-label" | "aria-labelledby" | "aria-invalid" | "aria-required"> {
  /** Deshabilita todas las opciones. El icono de información sigue funcionando. */
  disabled?: boolean;
  /** El nombre con el que se envía en un formulario. Sin él, uno automático. */
  name?: string;
  /** Las opciones. */
  children: ReactNode;
}

/** El valor del grupo, lo controle la app (`value`) o no. */
export function useGroupValue<T>({ fieldset, form, value, defaultValue, onValueChange }: {
  fieldset: RefObject<HTMLFieldSetElement | null>;
  form?: string;
  value: T | undefined;
  defaultValue: T;
  onValueChange?: (value: T) => void;
}) {
  const [own, setOwn] = useState({ value: defaultValue });
  // Una `action` de React puede cambiar `defaultValue` y resetear el formulario a la vez: cuenta el último.
  const initial = useRef(defaultValue);
  useLayoutEffect(() => {
    initial.current = defaultValue;
  });

  useEffect(() => {
    const owner = fieldset.current!.form;
    if (!owner) return;
    // El navegador cambia los controles después de este evento: hay que esperar a que termine. El objeto nuevo vuelve a pintar siempre,
    // y así los controles muestran también el valor que controla la app.
    const onReset = (event: Event) => setTimeout(() => !event.defaultPrevented && setOwn({ value: initial.current }));
    owner.addEventListener("reset", onReset);
    return () => owner.removeEventListener("reset", onReset);
  }, [fieldset, form]);

  const change = (next: T) => {
    if (value === undefined) setOwn({ value: next });
    onValueChange?.(next);
  };
  return [value === undefined ? own.value : value, change] as const;
}

/** La etiqueta, las opciones y el mensaje de error. `radio`: se anuncia como `radiogroup`, que admite obligatorio y error. */
export function OptionGroup({
  fieldset, radio = false, label, required, info, showInfo, helper, validation = "none",
  id, ref, className, children, "aria-describedby": describedBy, ...rest
}: Omit<OptionGroupProps, "name"> & { fieldset: RefObject<HTMLFieldSetElement | null>; radio?: boolean }) {
  useImperativeHandle(ref, () => fieldset.current!, [fieldset]);
  const labelId = useId();
  const requiredId = useId();
  const invalid = validation === "error";
  const { control, helperId } = useField({ id, required, helper, invalid, describedBy: [describedBy] });
  // Un grupo de casillas no admite `aria-required` ni `aria-invalid`: lo obligatorio va en el nombre.
  const hiddenRequired = required && !radio;
  return (
    <fieldset
      {...rest}
      {...control}
      {...(radio ? { role: "radiogroup" } : { "aria-required": undefined, "aria-invalid": undefined })}
      ref={fieldset}
      // Sin esto, el nombre incluiría el asterisco y el botón de información, que van en el `legend`.
      aria-labelledby={hiddenRequired ? `${labelId} ${requiredId}` : labelId}
      className={["w-full min-w-0", className].filter(Boolean).join(" ")}
    >
      {/* El icono de información va dentro del `legend`: así sigue activo con el grupo deshabilitado. */}
      <legend className="relative">
        <FieldHeader as="span" {...{ label, required, info, showInfo }}>
          <Text id={labelId} size="sm" weight="bold">{label}</Text>
          {hiddenRequired && <span id={requiredId} className="sr-only">{copy.field.required}</span>}
        </FieldHeader>
      </legend>
      {/* Cada opción suma 4 px arriba y abajo para pulsarla mejor; el margen los descuenta en los extremos. */}
      <div className="-my-1 flex flex-col">{children}</div>
      <FieldMessage id={helperId}>{invalid && helper}</FieldMessage>
    </fieldset>
  );
}
