import type { ComponentPropsWithRef } from "react";

const ORIENTATIONS = {
  horizontal: { base: "", sm: "border-t", md: "border-t-2", lg: "border-t-4" },
  vertical: { base: "h-auto border-t-0", sm: "border-l", md: "border-l-2", lg: "border-l-4" },
};

export interface DividerProps extends Omit<ComponentPropsWithRef<"hr">, "children" | "color"> {
  /** Hacia dónde va la línea. `vertical` toma el alto de la fila en la que está. */
  orientation?: "horizontal" | "vertical";
  /** Grosor: 1, 2 o 4 px. */
  size?: "sm" | "md" | "lg";
}

/** Una línea que separa grupos de contenido. */
export function Divider({ orientation = "horizontal", size = "sm", className, ...rest }: DividerProps) {
  const styles = ORIENTATIONS[orientation];
  return (
    <hr
      {...rest}
      aria-orientation={orientation === "vertical" ? "vertical" : undefined}
      className={["shrink-0 self-stretch border-default", styles.base, styles[size], className].filter(Boolean).join(" ")}
    />
  );
}
