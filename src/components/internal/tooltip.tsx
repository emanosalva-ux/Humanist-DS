import { createContext, type RefObject, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type TooltipPlacement = "top" | "bottom" | "left" | "right";

/** Dentro del `trigger` de un `Tooltip`: ahí no sale otro con el nombre del botón o el texto cortado. */
export const InsideTooltip = createContext(false);

/** Al pasar el mouse de largo no se abre, y da tiempo a llevarlo hasta el texto sin que se cierre. */
const HOVER_DELAY = 200;
/** Distancia mínima al borde de la ventana, en px. */
const MARGIN = 8;
/** Separación con el elemento, en px: lo que ocupa la flecha. */
const GAP = 8;
/** Lo más cerca que la flecha puede estar de una esquina, en px. */
const ARROW_INSET = 16;

const ORDER: Record<TooltipPlacement, TooltipPlacement[]> = {
  top: ["top", "bottom", "right", "left"],
  bottom: ["bottom", "top", "right", "left"],
  left: ["left", "right", "top", "bottom"],
  right: ["right", "left", "top", "bottom"],
};

/** El contorno de la flecha, hacia arriba. El punto 0,0 es el centro de su base, sobre el borde de la caja. */
const ARROW = "M-8.16 0C-7.55 0-6.98-.28-6.6-.75L-1.56-7.05C-.76-8.05.76-8.05 1.56-7.05L6.6-.75C6.98-.28 7.55 0 8.16 0";

/** Hacia dónde gira la flecha según el lado en que queda la caja. */
const ARROW_CLASSES =
  "absolute origin-top-left overflow-visible group-data-[side=top]/tooltip:rotate-180 group-data-[side=left]/tooltip:rotate-90 group-data-[side=right]/tooltip:-rotate-90";

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** Coloca la caja junto al elemento, en el primer lado donde quepa, con la flecha hacia su centro. */
function place(anchor: HTMLElement, box: HTMLElement, arrow: SVGSVGElement, placement: TooltipPlacement) {
  const from = anchor.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const [width, height] = [box.offsetWidth, box.offsetHeight];
  const free = {
    top: from.top - GAP - MARGIN - height,
    bottom: clientHeight - from.bottom - GAP - MARGIN - height,
    left: from.left - GAP - MARGIN - width,
    right: clientWidth - from.right - GAP - MARGIN - width,
  };
  const side = ORDER[placement].find((option) => free[option] >= 0) ?? (free.top > free.bottom ? "top" : "bottom");
  const vertical = side === "top" || side === "bottom";
  const [centerX, centerY] = [from.left + from.width / 2, from.top + from.height / 2];

  const left = vertical ? clamp(centerX - width / 2, MARGIN, Math.max(MARGIN, clientWidth - MARGIN - width)) : side === "left" ? from.left - GAP - width : from.right + GAP;
  const top = vertical ? (side === "top" ? from.top - GAP - height : from.bottom + GAP) : clamp(centerY - height / 2, MARGIN, Math.max(MARGIN, clientHeight - MARGIN - height));

  box.dataset.side = side;
  box.style.left = `${left}px`;
  box.style.top = `${top}px`;
  arrow.style.left = vertical ? `${clamp(centerX - left, ARROW_INSET, width - ARROW_INSET)}px` : side === "left" ? "100%" : "0";
  arrow.style.top = vertical ? (side === "top" ? "100%" : "0") : `${clamp(centerY - top, ARROW_INSET, height - ARROW_INSET)}px`;
}

/** Lo que comparten todos los tooltips: cuándo se abre, dónde se coloca y la caja (`layer`). `on` son sus reacciones a cada evento. */
export function useTooltip(anchor: RefObject<HTMLElement | null>, { text, title, placement = "top" }: { text: string; title?: string; placement?: TooltipPlacement }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const arrow = useRef<SVGSVGElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const touch = useRef(false);
  const byKeyboard = useRef(false);

  /** Abre o cierra; otra llamada anula la que esté esperando. */
  const change = (next: boolean, delay = 0) => {
    clearTimeout(timer.current);
    if (delay) timer.current = setTimeout(() => setOpen(next), delay);
    else setOpen(next);
  };
  const on = {
    enter: (pointerType: string) => {
      if (pointerType !== "touch") change(true, HOVER_DELAY);
    },
    leave: (pointerType: string) => {
      // Al salir el mouse sigue abierto si se llegó con el teclado.
      if (pointerType !== "touch" && !byKeyboard.current) change(false, HOVER_DELAY);
    },
    down: (pointerType: string) => {
      touch.current = pointerType === "touch";
    },
    focus: (element: Element) => {
      byKeyboard.current = element.matches(":focus-visible");
      if (byKeyboard.current) change(true);
    },
    blur: () => {
      byKeyboard.current = false;
      change(false);
    },
    click: () => {
      // Con el dedo no hay hover: el toque lo abre y lo cierra.
      change(touch.current ? !open : true);
      touch.current = false;
    },
    close: () => change(false),
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  useLayoutEffect(() => {
    if (!open) return;
    const update = () => anchor.current && box.current && arrow.current && place(anchor.current, box.current, arrow.current, placement);
    update();
    const resize = new ResizeObserver(update);
    if (anchor.current) resize.observe(anchor.current);
    if (box.current) resize.observe(box.current);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, placement, text, title]);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      clearTimeout(timer.current);
      setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      // Solo cierra el tooltip, no el modal donde está.
      event.stopPropagation();
      close();
    };
    const onPointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node;
      if (!anchor.current?.contains(target) && !box.current?.contains(target)) close();
    };
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [open]);

  const layer = open && createPortal(
    <div
      ref={box}
      aria-hidden="true"
      onClick={(event) => event.stopPropagation()}
      onPointerEnter={() => change(true)}
      onPointerLeave={(event) => on.leave(event.pointerType)}
      className="group/tooltip fixed z-tooltip flex w-max max-w-70 flex-col gap-1 rounded-sm p-2 text-left shadow-sm transition-opacity starting:opacity-0 motion-reduce:transition-none"
    >
      {/* El fondo va aparte: así el borde no suma 2 px a la caja, y la flecha lo tapa. */}
      <span className="absolute inset-0 rounded-sm border border-subtle bg-raised" />
      <svg ref={arrow} width="1" height="1" className={ARROW_CLASSES}>
        {/* Medio píxel hacia dentro, como el borde de la caja. */}
        <g transform="translate(0 .5)">
          <path d={`${ARROW}V1H-8.16Z`} style={{ fill: "var(--background-raised)" }} />
          <path d={ARROW} fill="none" style={{ stroke: "var(--border-subtle)" }} />
        </g>
      </svg>
      {title && <p className="relative text-xs font-bold text-pretty wrap-break-word text-secondary">{title}</p>}
      <p className="relative text-sm font-normal text-pretty wrap-break-word text-default">{text}</p>
    </div>,
    document.body,
  );
  return { on, layer };
}

/** Lo que ya responde al teclado o al clic. Una etiqueta cuenta: pulsarla lleva a su campo. */
const INTERACTIVE = "a[href], button, input, select, textarea, summary, label, [tabindex]:not([tabindex='-1'])";

/**
 * El tooltip que un componente muestra solo: el nombre de un `IconButton` o un texto cortado. No se añade a lo que dice el lector de
 * pantalla, porque ya lo lee.
 *
 * Si el elemento es interactivo o está dentro de uno, sale con el foco de ese, y pulsarlo lo cierra: el clic es para su acción.
 * Si no, `focusable` dice que el elemento tiene que recibir el foco por sí mismo.
 */
export function useAutoTooltip(element: RefObject<HTMLElement | null>, text: string | undefined, focusFrom?: RefObject<HTMLElement | null>) {
  const active = !useContext(InsideTooltip) && !!text;
  const [focusable, setFocusable] = useState(false);
  const { on, layer } = useTooltip(element, { text: text ?? "" });
  const latest = useRef(on);
  useLayoutEffect(() => {
    latest.current = on;
  });

  useEffect(() => {
    const node = element.current;
    if (!active || !node) return;
    const host = node.matches("button, label") ? node : node.parentElement?.closest<HTMLElement>(INTERACTIVE);
    const focused = focusFrom?.current ?? host ?? node;
    const clicked = host ?? node;
    setFocusable(focused === node && !host);

    // Con su menú abierto, el nombre del botón estorba.
    const expanded = () => host?.getAttribute("aria-expanded") === "true";
    const listeners = new AbortController();
    const { signal } = listeners;
    node.addEventListener("pointerenter", (event) => !expanded() && latest.current.enter(event.pointerType), { signal });
    node.addEventListener("pointerleave", (event) => latest.current.leave(event.pointerType), { signal });
    clicked.addEventListener("pointerdown", (event) => latest.current.down(event.pointerType), { signal });
    clicked.addEventListener("click", () => (host ? latest.current.close() : latest.current.click()), { signal });
    focused.addEventListener("focus", () => !expanded() && latest.current.focus(focused), { signal });
    focused.addEventListener("blur", () => latest.current.blur(), { signal });
    return () => {
      listeners.abort();
      latest.current.close();
      setFocusable(false);
    };
  }, [active, element, focusFrom]);

  return { focusable: active && focusable, tooltip: active && layer };
}
