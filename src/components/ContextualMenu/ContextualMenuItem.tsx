import type { ComponentPropsWithRef, ElementType, JSXElementConstructor, MouseEvent, PointerEvent, ReactNode } from "react";
import { hotkeyAria, hotkeyText } from "../internal/hotkey";
import { MENU_ITEM_CLASSES, MENU_ITEM_TYPE_CLASSES } from "../internal/menu";
import { MenuItemContent } from "../internal/MenuItemContent";
import { useMenu } from "../internal/MenuList";

/** `button`, `a` o el componente de enlace del router de la app. */
export type ContextualMenuItemElement = "button" | "a" | JSXElementConstructor<any>;

interface ItemBaseProps<E extends ContextualMenuItemElement> {
  /** `a` con `href`, o el enlace del router, si la opción lleva a otra página. */
  as?: E;
  /** `destructive` es solo para lo que no se puede deshacer. */
  type?: "option" | "destructive";
  /** Icono antes del texto. */
  iconLeft?: ReactNode;
  /** Atajo, como en Guides/Hotkeys: `Shift+E`. Funciona con el menú abierto. */
  hotkey?: string;
  /** Deshabilitada: no se puede elegir. */
  disabled?: boolean;
  /** Qué hace al elegirla. El menú ya se ha cerrado. */
  onSelect?: () => void;
  /** El texto. */
  children: ReactNode;
}

export type ContextualMenuItemProps<E extends ContextualMenuItemElement = "button"> = ItemBaseProps<E> &
  (E extends "a" ? { href: string } : unknown) &
  Omit<ComponentPropsWithRef<E>, keyof ItemBaseProps<E> | "color" | "role" | "tabIndex" | (E extends "a" ? "href" : never)>;

/** Una acción del menú. */
export function ContextualMenuItem<E extends ContextualMenuItemElement = "button">(props: ContextualMenuItemProps<E>) {
  const { as, type = "option", iconLeft, hotkey, disabled, onSelect, children, className, onClick, onPointerEnter, ...rest } =
    props as unknown as ContextualMenuItemProps & { onClick?: (event: MouseEvent<HTMLElement>) => void; onPointerEnter?: (event: PointerEvent<HTMLElement>) => void };
  const { close, scheduleSub } = useMenu("ContextualMenuItem");
  // Un enlace no se puede deshabilitar: se muestra como un botón.
  const Tag: ElementType = disabled ? "button" : (as ?? "button");
  return (
    <Tag
      {...(disabled ? {} : rest)}
      {...(Tag === "button" && { type: "button", disabled })}
      role="menuitem"
      tabIndex={-1}
      aria-keyshortcuts={hotkey && hotkeyAria(hotkey)}
      onPointerEnter={(event: PointerEvent<HTMLElement>) => {
        onPointerEnter?.(event);
        if (event.pointerType === "mouse") scheduleSub(null);
      }}
      onClick={(event: MouseEvent<HTMLElement>) => {
        onClick?.(event);
        close();
        onSelect?.();
      }}
      className={[MENU_ITEM_CLASSES, MENU_ITEM_TYPE_CLASSES[type], className].filter(Boolean).join(" ")}
    >
      <MenuItemContent iconLeft={iconLeft}>{children}</MenuItemContent>
      {/* Lo anuncia `aria-keyshortcuts`: leerlo también en el nombre lo repetiría. */}
      {hotkey && <span aria-hidden="true" className={`flex h-5 shrink-0 items-center text-xs font-medium ${type === "destructive" ? "text-inherit" : "text-caption group-active/item:text-inherit"}`}>{hotkeyText(hotkey)}</span>}
    </Tag>
  );
}
