import { type ComponentPropsWithRef, type ReactNode, useImperativeHandle, useRef } from "react";
import { BUTTON_BASE_CLASSES, BUTTON_ICON_CLASSES, BUTTON_TYPE_CLASSES, type ButtonSize, type ButtonType } from "../internal/button";
import { useAutoTooltip } from "../internal/tooltip";

const SIZE_CLASSES: Record<ButtonSize, string> = { sm: "p-1", md: "p-2", lg: "p-3" };

export interface IconButtonProps extends Omit<ComponentPropsWithRef<"button">, "type" | "children" | "aria-label"> {
  /** El icono. */
  icon: ReactNode;
  /** Qué hace el botón. Obligatorio: lo dice el lector de pantalla y se ve en un tooltip. */
  "aria-label": string;
  /** Jerarquía visual. No es el `type` de HTML: ese es `htmlType`. */
  type?: ButtonType;
  /** Tamaño: 28, 36 o 44 px de lado. */
  size?: ButtonSize;
  /** El `type` de HTML. `submit` envía el formulario. */
  htmlType?: "button" | "submit" | "reset";
}

/** Ejecuta una acción con solo un icono. */
export function IconButton({ icon, type = "primary", size = "md", htmlType = "button", className, ref, ...rest }: IconButtonProps) {
  const classes = [BUTTON_BASE_CLASSES, SIZE_CLASSES[size], BUTTON_TYPE_CLASSES[type], className];
  const button = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => button.current!, []);
  // Con un `title` propio ya se ve algo al pasar el mouse.
  const { tooltip } = useAutoTooltip(button, rest.title ? undefined : rest["aria-label"]);
  return (
    <>
      <button {...rest} ref={button} type={htmlType} className={classes.filter(Boolean).join(" ")}>
        <span aria-hidden="true" className={BUTTON_ICON_CLASSES}>{icon}</span>
      </button>
      {tooltip}
    </>
  );
}
