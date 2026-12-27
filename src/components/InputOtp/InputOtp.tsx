import { Fragment, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { FormField, keepFocusOut, useField, type ControlProps, type FieldProps } from "../internal/FormField";

export type InputOtpLayout = "6" | "3-3" | "2-2-2";

export interface InputOtpProps extends FieldProps, Omit<ControlProps<"input">, "type" | "value" | "defaultValue" | "placeholder"> {
  /** Cómo se agrupan los seis dígitos. Como en el mensaje que recibe la persona. */
  layout?: InputOtpLayout;
  /** El código, solo con dígitos. */
  value?: string;
  /** El código inicial, si la app no controla `value`. */
  defaultValue?: string;
}

const LENGTH = 6;
const GROUPS: Record<InputOtpLayout, number[][]> = {
  "6": [[0, 1, 2, 3, 4, 5]],
  "3-3": [[0, 1, 2], [3, 4, 5]],
  "2-2-2": [[0, 1], [2, 3], [4, 5]],
};
const digits = (text: string) => text.replace(/\D/g, "");

/**
 * Recoge un código de verificación de seis dígitos.
 *
 * Es un solo `input` transparente sobre las casillas, que son un dibujo: así se puede pegar el código, el móvil lo
 * ofrece al recibirlo y el lector de pantalla lee un campo, no seis.
 */
export function InputOtp({
  label, required, info, showInfo, helper, validation = "none", layout = "6",
  id, disabled, readOnly, className, style, value, defaultValue = "", onChange, onSelect, onBlur, onPaste, onKeyDown, onClick, "aria-describedby": describedBy, ...rest
}: InputOtpProps) {
  const boxes = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState(digits(defaultValue).slice(0, LENGTH));
  const [selection, setSelection] = useState<[number, number] | null>(null);
  const code = value === undefined ? typed : digits(value).slice(0, LENGTH);
  const invalid = validation === "error";
  const { control, helperId } = useField({ id, required, helper, invalid, readOnly, describedBy: [describedBy] });

  /** Elige una casilla: si tiene un dígito queda seleccionado, y lo que se escriba lo reemplaza. */
  const pick = (input: HTMLInputElement, index: number) => {
    const { length } = input.value;
    const start = Math.max(0, Math.min(index, length, LENGTH - 1));
    input.setSelectionRange(start, Math.min(start + 1, length));
    setSelection([input.selectionStart!, input.selectionEnd!]);
  };

  // Al escribir en medio del código, pasa a la casilla siguiente. Al borrar, se queda donde está.
  const previous = useRef(code);
  useLayoutEffect(() => {
    const grew = code.length >= previous.current.length && code !== previous.current;
    previous.current = code;
    const input = boxes.current?.querySelector("input");
    if (grew && input && input === document.activeElement && input.selectionStart === input.selectionEnd) pick(input, input.selectionStart!);
  }, [code]);

  const move = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
    const input = event.currentTarget;
    const start = input.selectionStart ?? 0;
    const target = { ArrowLeft: start - 1, ArrowRight: start + 1, Home: 0, End: LENGTH }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    pick(input, target);
  };

  const pickAt = (event: MouseEvent<HTMLInputElement>) => {
    onClick?.(event);
    const cells = [...boxes.current!.querySelectorAll("[data-digit]")];
    pick(event.currentTarget, cells.filter((cell) => cell.getBoundingClientRect().left <= event.clientX).length - 1);
  };

  const locked = disabled || readOnly;
  const active = (index: number) => !readOnly && selection !== null && index >= selection[0] && index < Math.max(selection[1], selection[0] + 1);
  // Es un solo campo: al pasar el mouse cambian todas las casillas.
  const border = invalid ? "border-error" : locked ? "border-default" : "border-default group-hover/otp:border-default-hover";
  const background = disabled ? "bg-disabled text-on-disabled" : readOnly ? "bg-disabled text-default" : "bg-surface";

  return (
    <FormField {...{ label, required, info, showInfo, helper, helperId, invalid, readOnly, className, style }} controlId={control.id}>
      <div ref={boxes} className="group/otp relative inline-flex" onMouseDown={readOnly ? keepFocusOut : undefined}>
        <div aria-hidden="true" className="flex items-center text-base">
          {GROUPS[layout].map((group, i) => (
            <Fragment key={group[0]}>
              {i > 0 && <span className="w-6 text-center text-caption">–</span>}
              {group.map((index, position) => (
                <span
                  key={index}
                  data-digit={index}
                  className={[
                    // El color del anillo está siempre puesto: así aparece al momento, sin animarse.
                    "flex min-h-10 min-w-10 items-center justify-center border -outline-offset-1 outline-focus transition-colors motion-reduce:transition-none",
                    // En la casilla activa, el anillo ocupa el sitio del borde.
                    active(index) ? "border-transparent" : border,
                    background,
                    position === 0 ? "rounded-l-sm" : "border-l-0",
                    position === group.length - 1 && "rounded-r-sm",
                    code[index] ? "font-bold" : "font-normal",
                    !locked && (code[index] ? "text-default" : "text-placeholder"),
                    // `relative` la pone por encima de las otras casillas, para que no tapen el anillo.
                    active(index) && "relative outline-2",
                  ].filter(Boolean).join(" ")}
                >
                  {code[index] ?? "0"}
                </span>
              ))}
            </Fragment>
          ))}
        </div>
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          {...rest}
          {...control}
          type="text"
          value={code}
          disabled={disabled}
          onBeforeInput={(event) => {
            const { data } = event as unknown as { data?: string | null };
            if (data && !digits(data)) event.preventDefault();
          }}
          onChange={(event) => {
            const input = event.currentTarget;
            const caret = digits(input.value.slice(0, input.selectionStart ?? undefined)).length;
            const next = digits(input.value).slice(0, LENGTH);
            // La app recibe el código limpio en `event.target.value`, aunque se pegue "123-456".
            if (next !== input.value) {
              input.value = next;
              input.setSelectionRange(caret, caret);
            }
            setTyped(next);
            onChange?.(event);
          }}
          onPaste={(event) => {
            onPaste?.(event);
            // Un código completo sustituye a todo lo que hubiera.
            if (digits(event.clipboardData.getData("text")).length >= LENGTH) event.currentTarget.select();
          }}
          onKeyDown={move}
          onClick={pickAt}
          onSelect={(event) => {
            onSelect?.(event);
            setSelection([event.currentTarget.selectionStart ?? 0, event.currentTarget.selectionEnd ?? 0]);
          }}
          onFocus={(event) => {
            rest.onFocus?.(event);
            setSelection([event.currentTarget.selectionStart ?? 0, event.currentTarget.selectionEnd ?? 0]);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            setSelection(null);
          }}
          className="absolute inset-0 w-full cursor-text text-transparent caret-transparent outline-none selection:bg-transparent read-only:cursor-default disabled:cursor-not-allowed"
        />
      </div>
    </FormField>
  );
}
