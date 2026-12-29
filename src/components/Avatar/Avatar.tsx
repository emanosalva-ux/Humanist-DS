import { type ComponentPropsWithRef, useImperativeHandle, useRef } from "react";
import { AVATAR_CIRCLE_CLASSES, AVATAR_SIZE_CLASSES, avatarColorClasses, type AvatarPerson, type AvatarSize, personInitial, personName } from "../internal/avatar";
import { useAutoTooltip } from "../internal/tooltip";

export type { AvatarSize };

export interface AvatarProps extends AvatarPerson, Omit<ComponentPropsWithRef<"span">, "children" | "color"> {
  /** Tamaño: 24, 32, 40 o 48 px. */
  size?: AvatarSize;
  /** Muestra el nombre en un tooltip. Solo si no está escrito al lado. */
  showTooltip?: boolean;
}

/** Identifica a una persona en poco espacio con su inicial y un color. */
export function Avatar({ personId, firstName, lastName, size = "md", showTooltip = false, className, ref, ...rest }: AvatarProps) {
  const initial = personInitial({ firstName, lastName });
  const name = personName({ firstName, lastName });
  const visible = initial !== undefined;

  const element = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => element.current!, [visible]);
  const { focusable, tooltip } = useAutoTooltip(element, showTooltip && visible ? name : undefined);
  if (!visible) return null;

  const classes = [
    AVATAR_CIRCLE_CLASSES,
    AVATAR_SIZE_CLASSES[size],
    avatarColorClasses(personId),
    showTooltip && "focus-visible:outline-2 focus-visible:outline-focus",
    className,
  ];
  return (
    <>
      <span
        {...rest}
        ref={element}
        // Sin tooltip es decorativo: el nombre ya está escrito al lado y se leería dos veces.
        {...(showTooltip ? { role: "img", "aria-label": name } : { "aria-hidden": true })}
        tabIndex={focusable ? 0 : undefined}
        className={classes.filter(Boolean).join(" ")}
      >
        {initial}
      </span>
      {tooltip}
    </>
  );
}
