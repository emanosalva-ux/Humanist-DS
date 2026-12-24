import type { ComponentPropsWithRef, ReactNode } from "react";
import { BUTTON_BASE_CLASSES, BUTTON_ICON_CLASSES, BUTTON_TYPE_CLASSES, type ButtonSize, type ButtonType } from "../internal/button";

const SIZE_CLASSES: Record<ButtonSize, string> = { sm: "p-1", md: "p-2", lg: "p-3" };

export interface IconButtonProps extends Omit<ComponentPropsWithRef<"button">, "type" | "children" | "aria-label"> {
  /** El icono. */
  icon: ReactNode;
  /** Qué hace el botón. Obligatorio: es lo único que dice el lector de pantalla. */
  "aria-label": string;
  /** Jerarquía visual. No es el `type` de HTML: ese es `htmlType`. */
  type?: ButtonType;
  /** Tamaño: 28, 36 o 44 px de lado. */
  size?: ButtonSize;
  /** El `type` de HTML. `submit` envía el formulario. */
  htmlType?: "button" | "submit" | "reset";
}

/** Ejecuta una acción con solo un icono. */
export function IconButton({ icon, type = "primary", size = "md", htmlType = "button", className, ...rest }: IconButtonProps) {
  const classes = [BUTTON_BASE_CLASSES, SIZE_CLASSES[size], BUTTON_TYPE_CLASSES[type], className];
  return (
    <button {...rest} type={htmlType} className={classes.filter(Boolean).join(" ")}>
      <span aria-hidden="true" className={BUTTON_ICON_CLASSES}>{icon}</span>
    </button>
  );
}
