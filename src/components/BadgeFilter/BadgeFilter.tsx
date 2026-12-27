import { type ComponentPropsWithRef, type ReactNode, useId, useRef } from "react";
import { ArrowUpDown, ListFilter, X } from "lucide-react";
import { copy } from "../../copy";
import { Icon } from "../Icon/Icon";
import { BadgeText } from "../internal/BadgeText";

const ICONS = { filter: <ListFilter />, sort: <ArrowUpDown /> };

export interface BadgeFilterProps extends Omit<ComponentPropsWithRef<"span">, "color"> {
  /** El filtro o el orden, con su valor: «Estado: Vencida». */
  children: ReactNode;
  /** Si es un filtro o un orden. Cambia el icono. */
  type?: "filter" | "sort";
  /** Qué hace la ×. La app quita el filtro o el orden y actualiza los resultados. */
  onRemove: () => void;
  /** El nombre de la × para los lectores de pantalla. Detrás se lee el texto. */
  removeLabel?: string;
}

/** Muestra un filtro o un orden aplicado, con una × para quitarlo. */
export function BadgeFilter({ children, type = "filter", onRemove, removeLabel = copy.action.remove, className, ...rest }: BadgeFilterProps) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const classes = [
    "relative inline-flex max-w-full items-center rounded-lg bg-gray-subtle py-1 pr-1 pl-2 align-middle text-gray",
    // El borde se dibuja encima (after): así no suma 2 px. El anillo de foco ocupa su sitio.
    "after:pointer-events-none after:absolute after:inset-0 after:rounded-lg after:border after:border-default",
    // El anillo rodea todo el filtro: sobre el gris no contrasta lo suficiente.
    "-outline-offset-1 has-focus-visible:outline-2 has-focus-visible:outline-focus has-focus-visible:after:border-transparent",
    className,
  ];
  return (
    <span {...rest} className={classes.filter(Boolean).join(" ")}>
      <Icon icon={ICONS[type]} size="sm" className="mr-1" />
      <BadgeText size="md" id={`${id}-text`} focusFrom={button}>{children}</BadgeText>
      {/* p-1 da un área de 24 px, y -my-1 evita que suba el alto. */}
      <button
        ref={button}
        type="button"
        id={`${id}-remove`}
        aria-label={removeLabel}
        aria-labelledby={`${id}-remove ${id}-text`}
        onClick={() => onRemove()}
        className="-my-1 inline-flex shrink-0 cursor-pointer p-1 outline-none"
      >
        <Icon icon={<X />} size="sm" />
      </button>
    </span>
  );
}
