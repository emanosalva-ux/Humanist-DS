import type { CSSProperties, ReactNode } from "react";
import { Text } from "../Text/Text";

/**
 * El control real: transparente, encima del dibujo y con 24 px de área. Marcarlo, el teclado y el formulario los resuelve el navegador.
 * El dibujo va justo después y cambia con `peer`.
 */
export const OPTION_INPUT_CLASSES =
  "peer absolute -top-1 -left-1 size-6 cursor-pointer appearance-none outline-none disabled:cursor-not-allowed";

/** Lo común al dibujo de la casilla y del círculo. El hover y el pressed responden también sobre el texto. */
export const OPTION_BOX_CLASSES = [
  "pointer-events-none absolute inset-0 border border-brand bg-primary transition-colors motion-reduce:transition-none",
  "group-hover/option:peer-enabled:bg-secondary-hover group-active/option:peer-enabled:bg-secondary-hover",
  // El anillo aparece al momento.
  "peer-focus-visible:outline-2 peer-focus-visible:outline-focus peer-focus-visible:transition-none",
].join(" ");

/** Una opción de `Checkbox` o de `RadioButtonItem`: el control de 16 px (`children`) y su texto. */
export function Option({ label, className, style, children }: { label?: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  const control = <span className="relative size-4 shrink-0 has-disabled:opacity-disabled">{children}</span>;
  if (!label) return <span className={["group/option inline-flex align-middle", className].filter(Boolean).join(" ")} style={style}>{control}</span>;
  const classes = ["group/option flex w-fit cursor-pointer gap-2 py-1 text-default has-disabled:cursor-not-allowed has-disabled:text-disabled", className];
  return (
    <label className={classes.filter(Boolean).join(" ")} style={style}>
      {/* Mide lo que una línea de texto: el control queda alineado con la primera. */}
      <span className="flex h-5 shrink-0 items-center">{control}</span>
      <Text size="sm" foreground="inherit" className="min-w-0 wrap-anywhere">{label}</Text>
    </label>
  );
}
