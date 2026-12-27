import type { ComponentPropsWithRef, ElementType, Ref } from "react";
import type { TextSize, TextWeight } from "../../tokens/type-variants";
import { FOREGROUND_CLASSES, type Foreground } from "../internal/foreground";
import { useMaxLines } from "../internal/useMaxLines";

export type TextElement = "p" | "span" | "div" | "label" | "small" | "strong" | "em" | "li" | "dt" | "dd";

const SIZE_CLASSES: Record<TextSize, string> = {
  base: "text-base",
  sm: "text-sm",
  xs: "text-xs",
};

const WEIGHT_CLASSES: Record<TextWeight, string> = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold tracking-wide",
  bold: "font-bold",
};

/** Tamaño y peso: solo las combinaciones que permite Foundations/Typography. */
type TextStyle =
  // Sin peso, vale cualquier tamaño.
  | { size?: TextSize; weight?: undefined }
  // Con peso, el que exista para el tamaño.
  | { [S in TextSize]: { size: S; weight: TextWeight<S> } }[TextSize]
  | { size?: undefined; weight: TextWeight<"base"> };

interface TextBaseProps<E extends TextElement> {
  /** Etiqueta HTML. No cambia el aspecto del texto. */
  as?: E;
  /** Color del texto. `inherit` toma el del elemento que lo contiene, p. ej. sobre un fondo sólido. */
  foreground?: Foreground;
  /** Líneas visibles antes de cortar con «…». Sin valor, el texto no se corta. */
  maxLines?: number;
}

export type TextProps<E extends TextElement = "span"> = TextBaseProps<E> &
  TextStyle &
  Omit<ComponentPropsWithRef<E>, keyof TextBaseProps<E> | "size" | "weight" | "color">;

/** Texto de la interfaz con los tamaños, pesos y colores del sistema. */
export function Text<E extends TextElement = "span">(props: TextProps<E>) {
  const {
    as = "span",
    size = "base",
    // `xs` no tiene peso normal.
    weight = size === "xs" ? "medium" : "normal",
    foreground = "default",
    maxLines,
    ref,
    className,
    style,
    title,
    tabIndex,
    ...rest
  } = props as TextProps;

  const Tag: ElementType = as;
  const classes = `${SIZE_CLASSES[size]} ${WEIGHT_CLASSES[weight]} text-pretty ${FOREGROUND_CLASSES[foreground]}`;
  const { props: shared, tooltip } = useMaxLines({ tag: as, classes, maxLines, ref: ref as Ref<HTMLElement>, className, style, title, tabIndex });

  return (
    <>
      <Tag {...rest} {...shared} />
      {tooltip}
    </>
  );
}
