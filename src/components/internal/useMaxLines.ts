import { type CSSProperties, type Ref, useImperativeHandle, useRef } from "react";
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
}

/**
 * Lo que comparten `Text` y `Heading`: corta el texto en `maxLines` líneas y, solo si
 * de verdad se corta, pone el texto completo en `title`. Un `title` propio se respeta.
 */
export function useMaxLines({ tag, classes, maxLines, ref, className, style, title }: Options) {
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

  return {
    ref: element as Ref<never>,
    className: allClasses,
    style: clamped ? ({ ...style, "--max-lines": maxLines } as CSSProperties) : style,
    title: title ?? fullText,
  };
}
