import type { ComponentPropsWithRef, ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import { BadgeText, type BadgeSize } from "../internal/BadgeText";

export type BadgeColor = "gray" | "blue" | "purple" | "green" | "yellow" | "orange" | "red";

const COLOR_CLASSES: Record<BadgeColor, string> = {
  gray: "bg-gray-subtle text-gray",
  blue: "bg-blue-subtle text-blue",
  purple: "bg-purple-subtle text-purple",
  green: "bg-green-subtle text-green",
  yellow: "bg-yellow-subtle text-yellow",
  orange: "bg-orange-subtle text-orange",
  red: "bg-red-subtle text-red",
};

// El borde se dibuja encima (after): así no suma 2 px y los dos tipos miden lo mismo.
const OUTLINE_CLASSES =
  "relative -outline-offset-1 rounded-sm text-caption has-focus-visible:after:border-transparent after:pointer-events-none after:absolute after:inset-0 after:rounded-sm after:border after:border-default";

interface BadgeBaseProps extends Omit<ComponentPropsWithRef<"span">, "color"> {
  /** El texto: una o dos palabras. */
  children: ReactNode;
  /** Tamaño: 24 o 28 px de alto. */
  size?: BadgeSize;
  /** Icono antes del texto. Es decorativo. */
  iconLeft?: ReactNode;
  /** Icono después del texto. Es decorativo. */
  iconRight?: ReactNode;
}

export type BadgeProps = BadgeBaseProps &
  (
    | {
        /** `filled` para estados y categorías; `outline` para datos neutros, como una fecha. */
        type?: "filled";
        /** Color de acento. El mismo estado o categoría lleva siempre el mismo. */
        color?: BadgeColor;
      }
    | { type: "outline"; color?: undefined }
  );

/** Marca el estado, la categoría o un dato corto de un registro. */
export function Badge({ children, type = "filled", color = "gray", size = "sm", iconLeft, iconRight, className, ...rest }: BadgeProps) {
  const classes = [
    "inline-flex max-w-full items-center gap-1 px-2 py-1 align-middle has-focus-visible:outline-2 has-focus-visible:outline-focus",
    // El contraste alto de Windows quita los fondos: sin borde parecería un texto suelto.
    type === "outline" ? OUTLINE_CLASSES : `rounded-lg forced-colors:border ${COLOR_CLASSES[color]}`,
    className,
  ];
  return (
    <span {...rest} className={classes.filter(Boolean).join(" ")}>
      {iconLeft && <Icon icon={iconLeft} size="sm" />}
      <BadgeText size={size}>{children}</BadgeText>
      {iconRight && <Icon icon={iconRight} size="sm" />}
    </span>
  );
}
