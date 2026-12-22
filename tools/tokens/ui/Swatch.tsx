import type { Rgba } from "../core/color";

/** Muestra de color. El color va en `style` porque es un dato del proyecto, no un estilo. */
export function Swatch({ color }: { color: Rgba }) {
  return (
    <span aria-hidden className="swatch inline-block size-5 shrink-0 overflow-hidden rounded-xs border border-default">
      <span className="block size-full" style={{ backgroundColor: color.hex, opacity: color.alpha }} />
    </span>
  );
}
