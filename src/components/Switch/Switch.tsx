import { type ComponentPropsWithRef, type KeyboardEvent, useId, useImperativeHandle, useRef } from "react";
import { FieldMessage, type FieldValidation } from "../internal/FormField";
import { useCheckedAfterReset } from "../internal/useCheckedAfterReset";
import { Text } from "../Text/Text";

/** El nombre: `label` a la vista, o `aria-label` si lo de al lado ya dice qué activa. */
type SwitchName =
  | {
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
    }
  | ({ label?: undefined; caption?: undefined; validation?: "none"; helper?: undefined } & (
      | { "aria-label": string; "aria-labelledby"?: undefined }
      | { "aria-label"?: undefined; "aria-labelledby": string }
    ));

/** El valor lo guarda la app (`checked`) o el navegador (`defaultChecked`). Sin `checked` no hay error: la app no podría devolver el valor anterior. */
type SwitchValue =
  | { checked: boolean; defaultChecked?: undefined; onChange: NonNullable<ComponentPropsWithRef<"input">["onChange"]> }
  | { checked?: undefined; defaultChecked?: boolean; onChange?: ComponentPropsWithRef<"input">["onChange"]; validation?: "none"; helper?: undefined };

export type SwitchProps = SwitchName &
  SwitchValue &
  Omit<
    ComponentPropsWithRef<"input">,
    | "type" | "role" | "size" | "children" | "required" | "readOnly" | "checked" | "defaultChecked" | "onChange"
    | "aria-label" | "aria-labelledby" | "aria-checked" | "aria-invalid" | "aria-required" | "aria-readonly"
  >;

// Sin hover: solo cambia al pulsar, y encendido. Pulsar la etiqueta también activa `active` en su control: lo hace el navegador.
const TRACK_CLASSES = [
  "peer block h-6 w-11 appearance-none rounded-lg bg-track checked:bg-brand",
  "enabled:cursor-pointer enabled:checked:active:bg-brand-pressed disabled:cursor-not-allowed",
  // `outline-focus` va siempre: así el color del anillo no se anima y aparece al momento.
  "outline-focus transition-colors motion-reduce:transition-none focus-visible:outline-2",
  // El contraste alto de Windows quita los fondos: el borde deja ver la pista.
  "forced-colors:border",
].join(" ");

// El hueco mide 24 px y deja 2 alrededor del círculo, que toma su color: `on-brand` es blanco en light y en dark.
const THUMB_CLASSES = [
  "pointer-events-none absolute top-0 left-0 flex size-6 items-center justify-center text-on-brand",
  "transition-transform ease-in-out motion-reduce:transition-none peer-checked:translate-x-5",
].join(" ");

/** Activa o desactiva una sola cosa, con efecto inmediato. */
export function Switch({
  label, caption, validation = "none", helper, id: ownId, checked, form, className, style, ref, onKeyDown, "aria-describedby": describedBy, ...rest
}: SwitchProps) {
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => input.current!, []);
  useCheckedAfterReset(input, checked, form);
  const autoId = useId();
  const id = ownId ?? autoId;
  const captionId = `${id}-caption`;
  const helperId = `${id}-helper`;
  const message = validation === "error" ? helper : undefined;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    // En un `input`, Enter envía el formulario que lo contiene.
    if (event.key === "Enter") event.preventDefault();
  };

  const control = (
    <span className="relative inline-flex shrink-0 align-middle has-disabled:opacity-disabled">
      <input
        {...rest}
        ref={input}
        id={id}
        form={form}
        checked={checked}
        type="checkbox"
        role="switch"
        onKeyDown={handleKeyDown}
        aria-describedby={[caption && captionId, message && helperId, describedBy].filter(Boolean).join(" ") || undefined}
        className={TRACK_CLASSES}
      />
      <span aria-hidden="true" className={THUMB_CLASSES}>
        {/* El contraste alto de Windows quita los fondos: el borde deja ver el círculo. */}
        <span className="size-5 rounded-full bg-current forced-colors:border" />
      </span>
    </span>
  );

  if (!label) return <span className={["inline-flex", className].filter(Boolean).join(" ")} style={style}>{control}</span>;

  return (
    <div className={["w-full", className].filter(Boolean).join(" ")} style={style}>
      <div className="group/switch flex w-full items-start gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1 text-default">
          <Text
            as="label"
            htmlFor={id}
            size="sm"
            weight="bold"
            foreground="inherit"
            className="w-fit max-w-full cursor-pointer wrap-anywhere group-has-disabled/switch:cursor-not-allowed"
          >
            {label}
          </Text>
          {caption && <Text as="p" id={captionId} size="sm" foreground="secondary" className="wrap-anywhere">{caption}</Text>}
        </div>
        {control}
      </div>
      <FieldMessage id={helperId}>{message}</FieldMessage>
    </div>
  );
}
