import { cloneElement, useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode, type Ref } from "react";
import { MenuList, type StartAt } from "../internal/MenuList";

type TriggerProps = {
  id?: string;
  ref?: Ref<HTMLButtonElement>;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
};

export interface ContextualMenuProps {
  /** El `Button` o `IconButton` que lo abre. */
  trigger: ReactElement;
  /** Con qué lado del botón se alinea. */
  align?: "start" | "end";
  /** Las opciones: `ContextualMenuItem`, `ContextualMenuSubmenu` y `Divider`. */
  children: ReactNode;
}

/** Reúne acciones y enlaces secundarios en un menú que se abre desde un botón. */
export function ContextualMenu({ trigger, align = "start", children }: ContextualMenuProps) {
  const props = trigger.props as TriggerProps;
  const root = useId();
  const autoId = useId();
  const triggerId = props.id ?? autoId;
  const button = useRef<HTMLButtonElement>(null);
  const [startAt, setStartAt] = useState<StartAt | null>(null);
  const open = startAt !== null;

  const { current: close } = useRef(() => {
    button.current?.focus();
    setStartAt(null);
  });

  // Pulsar fuera lo cierra, sin mover el foco: ya va a donde se pulsa.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Element;
      if (button.current?.contains(target) || target.closest?.(`[data-menu-root="${root}"]`)) return;
      setStartAt(null);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open, root]);

  return (
    <>
      {cloneElement(trigger as ReactElement<TriggerProps & Record<string, unknown>>, {
        id: triggerId,
        ref: (node: HTMLButtonElement | null) => {
          button.current = node;
          if (typeof props.ref === "function") props.ref(node);
          else if (props.ref) props.ref.current = node;
        },
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": open ? root : undefined,
        onClick: (event: MouseEvent<HTMLButtonElement>) => {
          props.onClick?.(event);
          // `detail` es 0 si el clic viene del teclado.
          if (!event.defaultPrevented) setStartAt(open ? null : event.detail === 0 ? "first" : "menu");
        },
        onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
          props.onKeyDown?.(event);
          if (event.defaultPrevented || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
          event.preventDefault();
          setStartAt(event.key === "ArrowDown" ? "first" : "last");
        },
      })}
      {open && (
        <MenuList id={root} root={root} anchor={button} labelledBy={triggerId} startAt={startAt} placement="bottom" align={align} onEscape={close} close={close}>
          {children}
        </MenuList>
      )}
    </>
  );
}
