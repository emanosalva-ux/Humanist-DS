import type { ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import { MENU_INDENT_CLASSES } from "./menu";

/** El icono, o su hueco si otras opciones lo tienen, y el texto. */
export function MenuItemContent({ iconLeft, children }: { iconLeft?: ReactNode; children: ReactNode }) {
  return (
    <>
      {iconLeft ? <Icon data-icon="" icon={iconLeft} /> : <span aria-hidden="true" className={MENU_INDENT_CLASSES} />}
      <span data-label="" className="min-w-0 flex-1 wrap-break-word">{children}</span>
    </>
  );
}
