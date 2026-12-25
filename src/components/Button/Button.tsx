import type { ComponentPropsWithRef, ReactNode } from "react";
import { BUTTON_BASE_CLASSES, BUTTON_ICON_CLASSES, BUTTON_TYPE_CLASSES, type ButtonSize, type ButtonType } from "../internal/button";

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "gap-1 px-2 py-1",
  md: "gap-2 px-3 py-2",
  lg: "gap-2 px-5 py-3",
};

export interface ButtonProps extends Omit<ComponentPropsWithRef<"button">, "type"> {
  /** Jerarquía visual. No es el `type` de HTML: ese es `htmlType`. */
  type?: ButtonType;
  /** Tamaño: 28, 36 o 44 px de alto. */
  size?: ButtonSize;
  /** El `type` de HTML. `submit` envía el formulario. */
  htmlType?: "button" | "submit" | "reset";
  /** Icono antes del texto. */
  iconLeft?: ReactNode;
  /** Icono después del texto. */
  iconRight?: ReactNode;
}

/** Ejecuta una acción. */
export function Button({ type = "primary", size = "md", htmlType = "button", iconLeft, iconRight, className, children, ...rest }: ButtonProps) {
  const classes = [BUTTON_BASE_CLASSES, SIZE_CLASSES[size], "text-sm font-semibold tracking-wide whitespace-nowrap", BUTTON_TYPE_CLASSES[type], className];
  return (
    <button {...rest} type={htmlType} className={classes.filter(Boolean).join(" ")}>
      {iconLeft && <span aria-hidden="true" className={BUTTON_ICON_CLASSES}>{iconLeft}</span>}
      {children}
      {iconRight && <span aria-hidden="true" className={BUTTON_ICON_CLASSES}>{iconRight}</span>}
    </button>
  );
}
