import type { ReactNode } from "react";
import { MENU_ICON_CLASSES, MENU_INDENT_CLASSES } from "./menu";

/** El icono, o su hueco si otras opciones lo tienen, y el texto. */
export function MenuItemContent({ iconLeft, children }: { iconLeft?: ReactNode; children: ReactNode }) {
  return (
    <>
      <span aria-hidden="true" {...(iconLeft ? { "data-icon": "" } : {})} className={iconLeft ? MENU_ICON_CLASSES : MENU_INDENT_CLASSES}>{iconLeft}</span>
      <span data-label="" className="min-w-0 flex-1 wrap-break-word">{children}</span>
    </>
  );
}
