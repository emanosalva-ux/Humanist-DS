import { type CSSProperties, type Ref, useImperativeHandle, useRef } from "react";
import { useAutoTooltip } from "./tooltip";
import { useIsTruncated } from "./useIsTruncated";

interface Options {
  /** Etiqueta que se pinta: si cambia, el elemento es otro. */
  tag: string;
  /** Clases del componente, sin las del corte. */
  classes: string;
  maxLines?: number;
  ref?: Ref<HTMLElement>;
  className?: string;
  style?: CSSProperties;
  title?: string;
  tabIndex?: number;
}

/**
 * Lo que comparten `Text`, `Heading` y `TextMono`: corta el texto en `maxLines` líneas y, solo si de verdad se corta, lo muestra
 * entero en un tooltip. Entonces el texto recibe el foco, salvo dentro de algo que ya lo recibe. Con un `title` propio no hay tooltip.
 */
export function useMaxLines({ tag, classes, maxLines, ref, className, style, title, tabIndex }: Options) {
  const clamped = maxLines !== undefined && maxLines >= 1;
  // En una sola línea se corta por letra; en varias, solo se parte la palabra que no cabe.
  const clamp = clamped && `line-clamp-(--max-lines) ${maxLines === 1 ? "break-all" : "wrap-break-word"}`;
  const allClasses = [classes, clamp, className].filter(Boolean).join(" ");

  const element = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => element.current!, [tag]);
  const fullText = useIsTruncated(element, {
    enabled: clamped && title === undefined,
    styleKey: `${tag} ${maxLines} ${allClasses}`,
  });

  const { focusable, tooltip } = useAutoTooltip(element, fullText);

  const props = {
    ref: element as Ref<never>,
    className: focusable ? `${allClasses} rounded-2xs focus-visible:outline-2 focus-visible:outline-focus` : allClasses,
    style: clamped ? ({ ...style, "--max-lines": maxLines } as CSSProperties) : style,
    title,
    tabIndex: tabIndex ?? (focusable ? 0 : undefined),
  };
  return { props, tooltip };
}
