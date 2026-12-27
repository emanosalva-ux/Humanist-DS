import { useId, useState, type MouseEvent } from "react";
import { Mic } from "lucide-react";
import { Text } from "../Text/Text";
import { BUTTON_BASE_CLASSES, BUTTON_ICON_CLASSES } from "../internal/button";
import { CONTROL_CLASSES, FormField, boxClasses, focusControl, keepFocusOut, useField, type ControlProps, type FieldProps } from "../internal/FormField";

export interface TextAreaProps extends FieldProps, ControlProps<"textarea"> {
  /** Máximo de caracteres. No corta el texto: al pasarse, el campo queda con error. */
  maxLength?: number;
  /** El mensaje al pasarse de `maxLength`. Por defecto, "Escribe máximo 500 caracteres", con el número de `maxLength`. */
  maxLengthMessage?: string;
  /** Muestra cuántos caracteres van, si hay `maxLength`. */
  showCounter?: boolean;
  /** Muestra el botón de dictar. El dictado lo hace la app. */
  showMicrophone?: boolean;
  /** Si se está dictando. */
  dictating?: boolean;
  /** Recibe si se empieza o se deja de dictar. */
  onDictatingChange?: (dictating: boolean) => void;
  /** Qué hace el botón de dictar, para los lectores de pantalla. */
  microphoneLabel?: string;
}

/** Con punto de miles: 1.500. */
const format = (n: number) => new Intl.NumberFormat("es-CO").format(n);

/** Lo que ocupa la esquina para estirar, en px: los 16 del indicador, que dibuja el navegador, y los 4 que lo separan del borde. */
const RESIZER = 20;

/** En la esquina se estira, no se enfoca. */
function inResizer(event: MouseEvent<HTMLElement>) {
  const { right, bottom } = event.currentTarget.getBoundingClientRect();
  return event.clientX >= right - RESIZER && event.clientY >= bottom - RESIZER;
}

/** Recoge un texto largo, de varias líneas. */
export function TextArea({
  label, required, info, showInfo, helper: ownHelper, validation = "none", maxLength, maxLengthMessage, showCounter = true,
  showMicrophone = false, dictating = false, onDictatingChange, microphoneLabel = "Dictar",
  id, disabled, readOnly, className, style, value, defaultValue, onChange, rows = 2, "aria-describedby": describedBy, ...rest
}: TextAreaProps) {
  const counterId = useId();
  const [typed, setTyped] = useState(String(defaultValue ?? "").length);
  const length = value === undefined ? typed : String(value).length;
  const exceeded = maxLength !== undefined && length > maxLength;
  const invalid = validation === "error" || exceeded;
  const helper = exceeded ? (maxLengthMessage ?? `Escribe máximo ${format(maxLength)} caracteres`) : ownHelper;
  const hasCounter = showCounter && maxLength !== undefined;
  const { control, helperId } = useField({ id, required, helper, invalid, readOnly, describedBy: [hasCounter && counterId, describedBy] });
  return (
    <FormField
      {...{ label, required, info, showInfo, helper, helperId, invalid, readOnly, className, style }}
      controlId={control.id}
      aside={hasCounter && (
        <Text as="p" id={counterId} size="xs" foreground={exceeded ? "error" : "caption"} className="mt-2 shrink-0 tabular-nums">
          {format(length)}/{format(maxLength)}
          <span className="sr-only"> caracteres</span>
        </Text>
      )}
    >
      {/* Se estira lo de dentro de la caja, no el textarea: el indicador queda en su esquina, a 4 px del borde (p-1), y no choca con el micrófono. */}
      <div
        className={`${boxClasses({ invalid, disabled, readOnly })} p-1`}
        aria-disabled={disabled || undefined}
        onMouseDown={(event) => !inResizer(event) && (readOnly ? keepFocusOut : focusControl)(event)}
      >
        <div className={`flex min-h-22 min-w-0 flex-1 gap-2 overflow-hidden py-1 pl-2 ${showMicrophone ? "pr-1" : "pr-2"} ${disabled ? "resize-none" : "resize-y"}`}>
          <textarea
            {...rest}
            {...control}
            rows={rows}
            value={value}
            defaultValue={defaultValue}
            disabled={disabled}
            onChange={(event) => {
              setTyped(event.target.value.length);
              onChange?.(event);
            }}
            // En solo lectura crece con el texto: sin foco, el teclado no podría desplazarlo.
            className={`${CONTROL_CLASSES} resize-none ${readOnly ? "field-sizing-content" : ""}`}
          />
          {showMicrophone && (
            <button
              type="button"
              aria-label={microphoneLabel}
              aria-pressed={dictating}
              disabled={disabled || readOnly}
              onClick={() => onDictatingChange?.(!dictating)}
              className={`${BUTTON_BASE_CLASSES} self-start p-1 ${dictating ? "bg-primary-selected text-brand forced-colors:border-2" : "text-caption forced-colors:border enabled:hover:bg-secondary-hover enabled:hover:text-default enabled:active:bg-secondary-pressed"}`}
            >
              <span aria-hidden="true" className={BUTTON_ICON_CLASSES}><Mic /></span>
            </button>
          )}
        </div>
      </div>
    </FormField>
  );
}
