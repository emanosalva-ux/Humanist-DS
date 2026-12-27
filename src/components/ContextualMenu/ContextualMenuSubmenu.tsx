import { useId, useRef, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { MENU_ICON_CLASSES, MENU_ITEM_CLASSES, MENU_ITEM_TYPE_CLASSES } from "../internal/menu";
import { MenuItemContent } from "../internal/MenuItemContent";
import { MenuList, useMenu, type StartAt } from "../internal/MenuList";

export interface ContextualMenuSubmenuProps {
  /** El texto de la opción que lo abre. */
  label: string;
  /** Icono antes del texto. */
  iconLeft?: ReactNode;
  /** Deshabilitado: no se puede abrir. */
  disabled?: boolean;
  /** Las opciones del submenú. */
  children: ReactNode;
}

/** Una opción que abre otro menú al lado. */
export function ContextualMenuSubmenu({ label, iconLeft, disabled, children }: ContextualMenuSubmenuProps) {
  const { root, close, openSub, setOpenSub, scheduleSub, keepSub } = useMenu("ContextualMenuSubmenu");
  const id = useId();
  const triggerId = useId();
  const item = useRef<HTMLButtonElement>(null);
  const [startAt, setStartAt] = useState<StartAt | null>(null);
  const open = openSub === id;
  /** Con el mouse no mueve el foco; con el teclado, entra en la primera opción. */
  const openFrom = (from: StartAt | null) => {
    setStartAt(from);
    setOpenSub(id);
  };
  return (
    <>
      <button
        ref={item}
        type="button"
        id={triggerId}
        role="menuitem"
        tabIndex={-1}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onPointerEnter={(event) => {
          if (event.pointerType !== "mouse" || disabled) return;
          if (!open) setStartAt(null);
          scheduleSub(id);
        }}
        onClick={(event) => openFrom(event.detail === 0 ? "first" : null)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowRight") return;
          event.preventDefault();
          openFrom("first");
        }}
        className={`${MENU_ITEM_CLASSES} ${MENU_ITEM_TYPE_CLASSES.option}`}
      >
        <MenuItemContent iconLeft={iconLeft}>{label}</MenuItemContent>
        <span aria-hidden="true" className={MENU_ICON_CLASSES}><ChevronRight /></span>
      </button>
      {open && (
        <MenuList
          id={id}
          root={root}
          anchor={item}
          labelledBy={triggerId}
          startAt={startAt}
          placement="side"
          isSub
          onPointerEnter={keepSub}
          onEscape={() => {
            item.current?.focus();
            setOpenSub(null);
          }}
          close={close}
        >
          {children}
        </MenuList>
      )}
    </>
  );
}
