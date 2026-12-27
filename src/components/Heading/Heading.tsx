import type { ComponentPropsWithRef, Ref } from "react";
import { FOREGROUND_CLASSES, type Foreground } from "../internal/foreground";
import { useMaxLines } from "../internal/useMaxLines";

export type HeadingType = "h1" | "h2" | "h3";
export type HeadingElement = HeadingType | "h4" | "h5" | "h6";

// Cada clase ya trae su peso.
const TYPE_CLASSES: Record<HeadingType, string> = {
  h1: "text-h1",
  h2: "text-h2",
  h3: "text-h3",
};

export interface HeadingProps extends Omit<ComponentPropsWithRef<"h2">, "color"> {
  /** Estilo del título: cómo se ve. */
  type?: HeadingType;
  /** Etiqueta HTML: el nivel en el esquema de la página. Por defecto, la misma que `type`. */
  as?: HeadingElement;
  /** Color del texto. `inherit` toma el del elemento que lo contiene, p. ej. sobre un fondo sólido. */
  foreground?: Foreground;
  /** Líneas visibles antes de cortar con «…». Sin valor, el título no se corta. */
  maxLines?: number;
}

/** Título de pantalla, sección o subsección. */
export function Heading({
  type = "h2",
  as: Tag = type,
  foreground = "default",
  maxLines,
  ref,
  className,
  style,
  title,
  tabIndex,
  ...rest
}: HeadingProps) {
  const classes = `${TYPE_CLASSES[type]} text-balance ${FOREGROUND_CLASSES[foreground]}`;
  const { props: shared, tooltip } = useMaxLines({ tag: Tag, classes, maxLines, ref: ref as Ref<HTMLElement>, className, style, title, tabIndex });

  return (
    <>
      <Tag {...rest} {...shared} />
      {tooltip}
    </>
  );
}
