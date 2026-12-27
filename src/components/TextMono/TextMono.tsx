import type { ComponentPropsWithRef, ElementType, Ref } from "react";
import type { MonoSize } from "../../tokens/type-variants";
import type { TextElement } from "../Text/Text";
import { FOREGROUND_CLASSES, type Foreground } from "../internal/foreground";
import { useMaxLines } from "../internal/useMaxLines";

const SIZE_CLASSES: Record<MonoSize, string> = {
  base: "text-base",
  sm: "text-sm",
};

interface TextMonoBaseProps<E extends TextElement> {
  /** Etiqueta HTML. No cambia el aspecto del texto. */
  as?: E;
  /** Tamaño del texto. El peso es siempre normal. */
  size?: MonoSize;
  /** Color del texto. `inherit` toma el del elemento que lo contiene. */
  foreground?: Foreground;
  /** Líneas visibles antes de cortar con «…». Sin valor, el texto no se corta. */
  maxLines?: number;
}

export type TextMonoProps<E extends TextElement = "span"> = TextMonoBaseProps<E> &
  Omit<ComponentPropsWithRef<E>, keyof TextMonoBaseProps<E> | "color">;

/** Identificadores y códigos, en la fuente mono y con peso normal. */
export function TextMono<E extends TextElement = "span">(props: TextMonoProps<E>) {
  const {
    as = "span",
    size = "base",
    foreground = "default",
    maxLines,
    ref,
    className,
    style,
    title,
    tabIndex,
    ...rest
  } = props as TextMonoProps;

  const Tag: ElementType = as;
  const classes = `${SIZE_CLASSES[size]} font-normal font-mono text-pretty ${FOREGROUND_CLASSES[foreground]}`;
  const { props: shared, tooltip } = useMaxLines({ tag: as, classes, maxLines, ref: ref as Ref<HTMLElement>, className, style, title, tabIndex });

  return (
    <>
      <Tag {...rest} {...shared} />
      {tooltip}
    </>
  );
}
