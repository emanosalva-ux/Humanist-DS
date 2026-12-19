import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import "./skeleton.css";

/** Duración de un barrido. Es un bucle de carga: no usa la escala `duration-*`. */
export const SKELETON_DURATION_MS = 1600;
/** Una carga más corta que esto no muestra skeleton: evita el parpadeo. */
export const SKELETON_DELAY_MS = 300;
/** Un skeleton que ya se ve se mantiene al menos este tiempo. */
export const SKELETON_MIN_VISIBLE_MS = 500;

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/* ── Primitivo ─────────────────────────────────────────────────────────── */

const SHAPES = {
  /** Una línea de texto: alto de `text-base`, radio de detalle. */
  text: "h-4 rounded-xs",
  /** Imagen, gráfico, tarjeta o control. El tamaño lo da `className`. */
  rect: "rounded-sm",
  /** Avatar o icono circular. Basta con un `size-*`. */
  circle: "aspect-square rounded-full",
} as const;

export type SkeletonShape = keyof typeof SHAPES;

/**
 * Quita de las clases de la forma el alto o el radio que `className` ya
 * define. Sin esto, `h-4` (forma) y `h-3` (className) conviven y gana el que
 * Tailwind ordena después, no el que se pidió.
 */
function withoutOverridden(shapeClasses: string, className = ""): string {
  const own = className.split(/\s+/);
  const has = (prefix: string) => own.some((c) => c.startsWith(prefix));
  return shapeClasses
    .split(" ")
    .filter((c) => !(c.startsWith("h-") && (has("h-") || has("size-"))) && !(c.startsWith("rounded-") && has("rounded-")))
    .join(" ");
}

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
      className={cx("hds-skeleton", withoutOverridden(SHAPES[shape], className), className)}
      style={{ animationDuration: `${SKELETON_DURATION_MS}ms`, animationDelay: `${delay}ms`, ...style }}
      {...rest}
    />
  );
}

/* ── Preset: texto ─────────────────────────────────────────────────────── */

/** Estilo de texto → clase de texto (da el alto de línea) y alto de la barra (≈ tamaño de letra). */
const TEXT_SIZES = {
  xs: { text: "text-xs", bar: "h-3" },
  sm: { text: "text-sm", bar: "h-3" },
  base: { text: "text-base", bar: "h-4" },
  lg: { text: "text-lg", bar: "h-5" },
} as const;

export type SkeletonTextSize = keyof typeof TEXT_SIZES;

export interface SkeletonTextProps extends HTMLAttributes<HTMLDivElement> {
  /** Número de líneas del texto que sustituye. */
  lines?: number;
  /** Estilo del texto final: cada línea ocupa su alto de línea. */
  size?: SkeletonTextSize;
}

/**
 * Párrafo en carga. Cada línea mide el alto de línea del estilo de texto, así
 * que el bloque ocupa lo mismo que el texto final. La última línea es más corta.
 */
export function SkeletonText({ lines = 3, size = "base", className, ...rest }: SkeletonTextProps) {
  const s = TEXT_SIZES[size];
  return (
    <div aria-hidden="true" className={className} {...rest}>
      {Array.from({ length: Math.max(1, lines) }, (_, i) => (
        // El espacio de anchura cero da a la fila el alto de línea del estilo.
        <div key={i} className={cx("flex items-center", s.text)}>
          <Skeleton shape="text" className={cx(s.bar, lines > 1 && i === lines - 1 ? "w-2/3" : "w-full")} />
          {"\u200b"}
        </div>
      ))}
    </div>
  );
}

/* ── Agrupación y anuncio ──────────────────────────────────────────────── */

export interface SkeletonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Texto que oye el lector de pantalla. */
  label?: string;
  /**
   * Carga recién empezada (fase `"pending"` de `useSkeleton`): reserva el
   * espacio, pero no se ve ni se anuncia.
   */
  pending?: boolean;
}

/**
 * Agrupa los bloques de una zona que carga y la anuncia una vez
 * (`role="status"`). No lleva `aria-busy`: en una región viva, `aria-busy`
 * silencia el aviso. `aria-busy` va en la zona que recibe el contenido.
 */
export function SkeletonGroup({ label = "Cargando…", pending = false, className, children, ...rest }: SkeletonGroupProps) {
  if (pending) {
    return (
      <div aria-hidden="true" className={cx("invisible", className)} {...rest}>
        {children}
      </div>
    );
  }
  return (
    <div role="status" className={className} {...rest}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/* ── Comportamiento en el tiempo ───────────────────────────────────────── */

export type SkeletonPhase = "pending" | "skeleton" | "content";

export interface UseSkeletonOptions {
  /** Espera antes de mostrar el skeleton. */
  delay?: number;
  /** Tiempo mínimo visible una vez mostrado. */
  minVisible?: number;
}

/**
 * Decide qué mostrar mientras algo carga:
 * - `"pending"`: la carga acaba de empezar. `<SkeletonGroup pending>`.
 * - `"skeleton"`: ya pasó el retardo. `<SkeletonGroup>`.
 * - `"content"`: el contenido.
 *
 * Una carga que termina antes del retardo pasa directa a `"content"`, sin
 * parpadeo. Un skeleton que llegó a verse se mantiene `minVisible` ms.
 */
export function useSkeleton(
  loading: boolean,
  { delay = SKELETON_DELAY_MS, minVisible = SKELETON_MIN_VISIBLE_MS }: UseSkeletonOptions = {},
): SkeletonPhase {
  const [phase, setPhase] = useState<SkeletonPhase>(loading ? "pending" : "content");
  const shownAt = useRef(0);

  useEffect(() => {
    if (loading) {
      if (phase === "content") {
        setPhase("pending");
        return;
      }
      if (phase === "skeleton") return;
      const t = setTimeout(() => {
        shownAt.current = performance.now();
        setPhase("skeleton");
      }, delay);
      return () => clearTimeout(t);
    }
    if (phase === "skeleton") {
      const left = minVisible - (performance.now() - shownAt.current);
      if (left > 0) {
        const t = setTimeout(() => setPhase("content"), left);
        return () => clearTimeout(t);
      }
    }
    setPhase("content");
  }, [loading, phase, delay, minVisible]);

  return phase;
}
