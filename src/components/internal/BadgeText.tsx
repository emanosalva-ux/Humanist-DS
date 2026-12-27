import { type ReactNode, type RefObject, useRef } from "react";
import { useAutoTooltip } from "./tooltip";
import { useIsTruncated } from "./useIsTruncated";

export type BadgeSize = "sm" | "md";

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "text-xs font-semibold tracking-wide",
  md: "text-sm font-semibold tracking-wide",
};

/**
 * El texto de `Badge` y `BadgeFilter`: una línea que, si no cabe, se corta con «…» y se ve entera en un tooltip. Entonces recibe el
 * foco, y el anillo lo dibuja el badge. `focusFrom`: un botón del propio badge cuyo foco también lo muestra.
 */
export function BadgeText({ size, id, focusFrom, children }: { size: BadgeSize; id?: string; focusFrom?: RefObject<HTMLElement | null>; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { focusable, tooltip } = useAutoTooltip(ref, useIsTruncated(ref, { enabled: true, styleKey: size }), focusFrom);
  return (
    <>
      <span ref={ref} id={id} tabIndex={focusable ? 0 : undefined} className={`truncate outline-none ${SIZE_CLASSES[size]}`}>
        {children}
      </span>
      {tooltip}
    </>
  );
}
