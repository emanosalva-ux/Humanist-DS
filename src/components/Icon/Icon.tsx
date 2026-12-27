import type { ComponentPropsWithRef, ReactNode } from "react";
import { FOREGROUND_CLASSES, type Foreground } from "../internal/foreground";

export type IconSize = "sm" | "md" | "lg";

const SIZE_CLASSES: Record<IconSize, string> = { sm: "size-4", md: "size-5", lg: "size-6" };

export interface IconProps extends Omit<ComponentPropsWithRef<"span">, "children" | "color" | "role" | "aria-hidden" | "aria-label"> {
  /** El icono, de Lucide. */
  icon: ReactNode;
  /** Tamaño: 16, 20 o 24 px de lado. */
  size?: IconSize;
  /** Color del icono. `inherit` toma el del texto que lo rodea. */
  foreground?: Foreground;
  /** Qué significa el icono, solo si informa sin un texto al lado. Sin él, los lectores de pantalla lo ignoran. */
  "aria-label"?: string;
}

/** Un icono suelto, con los tamaños y los colores del sistema. */
export function Icon({ icon, size = "md", foreground = "inherit", "aria-label": label, className, ...rest }: IconProps) {
  const classes = ["inline-flex shrink-0 align-middle [&>svg]:size-full", SIZE_CLASSES[size], FOREGROUND_CLASSES[foreground], className];
  return (
    <span {...rest} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} className={classes.filter(Boolean).join(" ")}>
      {icon}
    </span>
  );
}
