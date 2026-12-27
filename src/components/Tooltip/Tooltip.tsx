import { cloneElement, useId, useRef, type FocusEvent, type MouseEvent, type PointerEvent, type ReactElement, type Ref } from "react";
import { InsideTooltip, useTooltip, type TooltipPlacement } from "../internal/tooltip";

export type { TooltipPlacement };

export interface TooltipProps {
  /** La explicación. */
  text: string;
  /** Un título corto encima del texto. */
  title?: string;
  /** El elemento que lo abre. Tiene que poder recibir el foco, como un `IconButton`. */
  trigger: ReactElement;
  /** De qué lado aparece. Si no cabe, pasa al contrario. */
  placement?: TooltipPlacement;
}

type TriggerProps = {
  ref?: Ref<HTMLElement>;
  "aria-describedby"?: string;
  onPointerEnter?: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave?: (event: PointerEvent<HTMLElement>) => void;
  onPointerDown?: (event: PointerEvent<HTMLElement>) => void;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
};

/** Explica un elemento con un texto breve que aparece al pasar el mouse, al llegar con el teclado o al tocarlo. */
export function Tooltip({ text, title, trigger, placement = "top" }: TooltipProps) {
  const props = trigger.props as TriggerProps;
  const id = useId();
  const anchor = useRef<HTMLElement>(null);
  const { on, layer } = useTooltip(anchor, { text, title, placement });

  return (
    <>
      <InsideTooltip value={true}>
        {cloneElement(trigger as ReactElement<TriggerProps>, {
          ref: (node: HTMLElement | null) => {
            anchor.current = node;
            if (typeof props.ref === "function") props.ref(node);
            else if (props.ref) props.ref.current = node;
          },
          "aria-describedby": [props["aria-describedby"], id].filter(Boolean).join(" "),
          onPointerEnter: (event) => {
            props.onPointerEnter?.(event);
            on.enter(event.pointerType);
          },
          onPointerLeave: (event) => {
            props.onPointerLeave?.(event);
            on.leave(event.pointerType);
          },
          onPointerDown: (event) => {
            props.onPointerDown?.(event);
            on.down(event.pointerType);
          },
          onFocus: (event) => {
            props.onFocus?.(event);
            on.focus(event.currentTarget);
          },
          onBlur: (event) => {
            props.onBlur?.(event);
            on.blur();
          },
          onClick: (event) => {
            props.onClick?.(event);
            on.click();
          },
        })}
      </InsideTooltip>
      {/* Siempre está en la página: el lector de pantalla lo lee al llegar al elemento, sin esperar a que se abra. */}
      <span id={id} hidden>{title ? `${title}. ${text}` : text}</span>
      {layer}
    </>
  );
}
