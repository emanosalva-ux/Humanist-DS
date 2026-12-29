import type { ComponentPropsWithRef, CSSProperties, MouseEvent, ReactNode } from "react";
import { useId } from "react";
import { Info } from "lucide-react";
import { Icon } from "../Icon/Icon";
import { Text } from "../Text/Text";
import { Tooltip } from "../Tooltip/Tooltip";
import { BUTTON_BASE_CLASSES } from "./button";

/** Lo que comparten los campos de formulario: etiqueta, mensaje, estados y foco. */
export type FieldValidation = "none" | "error";

/** Props que tienen todos los campos. */
export interface FieldProps {
  /** Dice qué es el campo. Siempre visible: el placeholder no la sustituye. */
  label: string;
  /** Obligatorio: añade el asterisco y lo avisa a los lectores de pantalla. La app comprueba si está vacío. */
  required?: boolean;
  /** El mensaje de error, bajo el campo: qué pasó y cómo corregirlo. Solo se ve con `validation="error"`. */
  helper?: string;
  /** Explica el campo en un tooltip, desde un icono junto a la etiqueta. */
  info?: string;
  /** Muestra el icono de información. Necesita `info`. */
  showInfo?: boolean;
  /** Resultado de la validación. */
  validation?: FieldValidation;
}

/** Atributos de HTML que pasan al control. Los de ARIA que faltan los pone el campo. */
export type ControlProps<E extends "input" | "textarea"> = Omit<
  ComponentPropsWithRef<E>,
  keyof FieldProps | "size" | "children" | "maxLength" | "aria-label" | "aria-labelledby" | "aria-invalid" | "aria-required"
>;

/** Une el control con su etiqueta y sus textos. `describedBy`: otros textos que lo describen, como la unidad. */
export function useField({ id: ownId, required, helper, invalid, readOnly, describedBy }: {
  id?: string;
  required?: boolean;
  helper?: string;
  invalid: boolean;
  readOnly?: boolean;
  describedBy: (string | false | undefined)[];
}) {
  const autoId = useId();
  const id = ownId ?? autoId;
  const helperId = `${id}-helper`;
  return {
    helperId,
    control: {
      id,
      // Solo lectura: el teclado no entra. Es `readOnly` y no `disabled` para que el dato se envíe con el formulario.
      ...(readOnly && { readOnly, tabIndex: -1, autoFocus: false }),
      // `aria-required` y no `required`: el navegador no debe mostrar sus propios mensajes.
      "aria-required": required || undefined,
      "aria-invalid": invalid || undefined,
      "aria-describedby": [invalid && helper && helperId, ...describedBy].filter(Boolean).join(" ") || undefined,
    },
  };
}

/** La fila de la etiqueta: el texto (`children`), el asterisco y el icono de información. `as="span"` dentro de un `legend`, que no admite un `div`. */
export function FieldHeader({ as: Tag = "div", label, required, info, showInfo = true, children }: Pick<FieldProps, "label" | "required" | "info" | "showInfo"> & {
  as?: "div" | "span";
  children: ReactNode;
}) {
  return (
    <Tag className="mb-2 flex gap-1">
      {children}
      {required && <Text aria-hidden="true" size="sm" weight="bold" foreground="red">*</Text>}
      {showInfo && info && (
        <span className="flex h-5 shrink-0 items-center">
          <Tooltip
            text={info}
            trigger={
              // Sin hover propio: lo que responde es el tooltip. El icono mide 16 px y el área, 24: el margen negativo hace que ocupe lo que el icono.
              <button type="button" aria-label={`Más información sobre ${label}`} className={`${BUTTON_BASE_CLASSES} -m-1 size-6 text-caption`}>
                <Icon icon={<Info />} size="sm" />
              </button>
            }
          />
        </span>
      )}
    </Tag>
  );
}

/** El mensaje de error. El contenedor siempre está en la página: así se anuncia el mensaje que aparece después. */
export function FieldMessage({ id, children }: { id: string; children?: ReactNode }) {
  return <div aria-live="polite">{children && <Text as="p" id={id} size="xs" foreground="error" className="mt-2">{children}</Text>}</div>;
}

/** La etiqueta arriba, el control y el mensaje debajo. `aside`: lo que va a la derecha del mensaje, como un contador. */
export function FormField({ controlId, helperId, label, required, info, showInfo, helper, aside, invalid, readOnly, className, style, children }: {
  controlId: string;
  helperId: string;
  label: string;
  required?: boolean;
  info?: string;
  showInfo?: boolean;
  helper?: string;
  aside?: ReactNode;
  invalid: boolean;
  readOnly?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className={["w-full", className].filter(Boolean).join(" ")} style={style}>
      <FieldHeader {...{ label, required, info, showInfo }}>
        {/* Pulsar la etiqueta lleva al campo, salvo en solo lectura. */}
        <Text as="label" htmlFor={controlId} size="sm" weight="bold" onClick={readOnly ? (event) => event.preventDefault() : undefined}>{label}</Text>
      </FieldHeader>
      {children}
      <div className="flex justify-between gap-3">
        <FieldMessage id={helperId}>{invalid && helper}</FieldMessage>
        {aside}
      </div>
    </div>
  );
}

/** La caja del campo. El borde se dibuja encima (after): así no suma 2 px y mide lo mismo que un botón. */
export function boxClasses({ invalid, disabled, readOnly }: { invalid: boolean; disabled?: boolean; readOnly?: boolean }) {
  const locked = disabled || readOnly;
  return [
    "relative flex rounded-sm text-sm font-normal after:pointer-events-none after:absolute after:inset-0 after:rounded-sm after:border",
    // Solo se anima el borde: el anillo de foco aparece al momento.
    "after:transition-colors motion-reduce:after:transition-none",
    // El anillo rodea la caja entera, también al pulsar con el mouse. Ocupa el sitio del borde, que se quita sin animarse.
    "-outline-offset-1 has-[input:focus,textarea:focus]:outline-2 has-[input:focus,textarea:focus]:outline-focus",
    "has-[input:focus,textarea:focus]:after:border-transparent has-[input:focus,textarea:focus]:after:transition-none",
    // Solo lectura se ve como deshabilitado, pero su texto es un dato que hay que leer: contrasta más.
    disabled ? "bg-disabled text-on-disabled" : readOnly ? "bg-disabled text-default" : "bg-surface text-default",
    disabled ? "cursor-not-allowed" : readOnly ? "cursor-default" : "cursor-text",
    invalid ? "after:border-error" : "after:border-default",
    !invalid && !locked && "hover:after:border-default-hover",
  ].filter(Boolean).join(" ");
}

export const CONTROL_CLASSES =
  "min-w-0 flex-1 outline-none placeholder:text-placeholder read-only:cursor-default disabled:cursor-not-allowed read-only:placeholder:text-inherit";

/** Pulsar cualquier parte de la caja, como la unidad o el margen, lleva el foco al control. */
export function focusControl(event: MouseEvent<HTMLElement>) {
  if ((event.target as Element).closest("input, textarea, select, button")) return;
  event.preventDefault();
  event.currentTarget.querySelector<HTMLElement>("input, textarea")?.focus();
}

/** En solo lectura, pulsar el campo no pone el cursor dentro. */
export function keepFocusOut(event: MouseEvent<HTMLElement>) {
  event.preventDefault();
}
