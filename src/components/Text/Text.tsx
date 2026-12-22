import type { ComponentPropsWithRef, ElementType, Ref } from "react";
import type { TextSize, TextWeight } from "../../tokens/type-variants";
import { FOREGROUND_CLASSES, type Foreground } from "../internal/foreground";
import { useMaxLines } from "../internal/useMaxLines";

export type TextElement = "p" | "span" | "div" | "label" | "small" | "strong" | "em" | "li" | "dt" | "dd";

const SIZE_CLASSES: Record<TextSize, string> = {
  lg: "text-lg",
  base: "text-base",
  sm: "text-sm",
  xs: "text-xs",
};

const WEIGHT_CLASSES: Record<TextWeight, string> = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
};

/** Tamaño, peso y mono: solo las combinaciones que permite Foundations/Typography. */
type TextStyle =
  // Sin peso, vale cualquier tamaño, con o sin mono.
  | { size?: TextSize; weight?: undefined; mono?: boolean }
  // Con peso, el que exista para el tamaño.
  | { [S in TextSize]: { size: S; weight: TextWeight<S>; mono?: false } }[TextSize]
  | { size?: undefined; weight: TextWeight<"base">; mono?: false }
  // Mono solo va en normal.
  | { size?: TextSize; weight: "normal"; mono: true };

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
  Omit<ComponentPropsWithRef<E>, keyof TextBaseProps<E> | "size" | "weight" | "mono" | "color">;

/** Texto de la interfaz con los tamaños, pesos y colores del sistema. */
export function Text<E extends TextElement = "span">(props: TextProps<E>) {
  const {
    as = "span",
    size = "base",
    mono = false,
    // `xs` no tiene peso normal, salvo en mono, que solo existe en normal.
    weight = size === "xs" && !mono ? "medium" : "normal",
    foreground = "default",
    maxLines,
    ref,
    className,
    style,
    title,
    ...rest
  } = props as TextProps;

  const Tag: ElementType = as;
  const classes = [SIZE_CLASSES[size], WEIGHT_CLASSES[weight], mono && "font-mono", FOREGROUND_CLASSES[foreground]]
    .filter(Boolean)
    .join(" ");
  const shared = useMaxLines({ tag: as, classes, maxLines, ref: ref as Ref<HTMLElement>, className, style, title });

  return <Tag {...rest} {...shared} />;
}
