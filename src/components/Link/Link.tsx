import type { ComponentPropsWithRef, ElementType, JSXElementConstructor, ReactNode } from "react";
import { ExternalLink } from "lucide-react";
import { Icon } from "../Icon/Icon";

/** `a`, o el componente de enlace del router de la app. */
export type LinkElement = "a" | JSXElementConstructor<any>;
export type LinkForeground = "link" | "inherit";

const FOREGROUND_CLASSES: Record<LinkForeground, string> = {
  link: "text-link",
  inherit: "text-inherit",
};

interface LinkBaseProps<E extends LinkElement> {
  /** `a`, o el componente de enlace del router de la app: así cambia de página sin recargarla. No cambia el aspecto. */
  as?: E;
  /** Abre otra pestaña. Añade un icono y lo avisa a los lectores de pantalla. */
  external?: boolean;
  /** Color. `inherit` toma el del elemento que lo contiene, p. ej. sobre un fondo sólido. */
  foreground?: LinkForeground;
  /** El texto: dice a dónde lleva. */
  children: ReactNode;
}

export type LinkProps<E extends LinkElement = "a"> = LinkBaseProps<E> &
  // Sin `href`, un `a` no se puede enfocar ni pulsar. Un router puede llamarlo de otra forma (`to`).
  (E extends "a" ? { href: string } : unknown) &
  Omit<ComponentPropsWithRef<E>, keyof LinkBaseProps<E> | "color" | (E extends "a" ? "href" : never)>;

/** Lleva a otra página, a otra parte de la misma o a un sitio externo. */
export function Link<E extends LinkElement = "a">(props: LinkProps<E>) {
  const { as = "a", external = false, foreground = "link", className, children, ...rest } = props as unknown as LinkProps;
  const Tag: ElementType = as;
  // El tamaño, el peso y el interletrado son los del texto que lo rodea.
  const classes = [
    "rounded-2xs underline focus-visible:outline-2 focus-visible:outline-focus",
    FOREGROUND_CLASSES[foreground],
    className,
  ];
  return (
    <Tag {...(external && { target: "_blank", rel: "noopener noreferrer" })} {...rest} className={classes.filter(Boolean).join(" ")}>
      {children}
      {external && (
        <>
          <Icon icon={<ExternalLink />} size="sm" className="ml-1" />
          <span className="sr-only"> (se abre en otra pestaña)</span>
        </>
      )}
    </Tag>
  );
}
