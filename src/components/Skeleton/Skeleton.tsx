import { useState, type HTMLAttributes } from "react";
import "./skeleton.css";

/** Duración de un barrido. Es un bucle de carga: no usa la escala `duration-*`. */
export const SKELETON_DURATION_MS = 1600;

const SHAPES = {
  /** Una línea de texto: alto de `text-base`, radio de detalle. */
  text: "h-4 rounded-xs",
  /** Imagen, gráfico, tarjeta o control. El tamaño lo da `className`. */
  rect: "rounded-sm",
  /** Avatar o icono circular. Basta con un `size-*`. */
  circle: "aspect-square rounded-full",
} as const;

export type SkeletonShape = keyof typeof SHAPES;

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  /** Forma del contenido que sustituye. */
  shape?: SkeletonShape;
}

/**
 * Bloque que ocupa el lugar de un contenido que aún no ha llegado.
 * Es decorativo (`aria-hidden`): el aviso de carga lo da `SkeletonGroup`.
 */
export function Skeleton({ shape = "rect", className, style, ...rest }: SkeletonProps) {
  // Desfase según el reloj de la página: todos los bloques barren a la vez,
  // aunque se monten en momentos distintos.
  const [delay] = useState(() => -Math.round(performance.now() % SKELETON_DURATION_MS));
  return (
    <span
      aria-hidden="true"
      data-shape={shape}
      className={["hds-skeleton", SHAPES[shape], className].filter(Boolean).join(" ")}
      style={{ animationDuration: `${SKELETON_DURATION_MS}ms`, animationDelay: `${delay}ms`, ...style }}
      {...rest}
    />
  );
}

export interface SkeletonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Texto que oye el lector de pantalla. */
  label?: string;
}

/**
 * Agrupa los bloques de una zona que carga y la anuncia una vez
 * (`role="status"`). No lleva `aria-busy`: en una región viva, `aria-busy`
 * silencia el aviso. `aria-busy` va en la zona que recibe el contenido.
 */
export function SkeletonGroup({ label = "Cargando…", children, ...rest }: SkeletonGroupProps) {
  return (
    <div role="status" {...rest}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
