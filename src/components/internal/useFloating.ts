import { type RefObject, useLayoutEffect } from "react";

/** Distancia mínima al borde de la ventana, en px. */
const MARGIN = 8;
/** Separación con el elemento que la abre o, si va al lado, con el menú donde está ese elemento, en px. */
const GAP = 4;

export interface FloatingOptions {
  /** `bottom`: debajo del elemento, o encima si no cabe. `side`: al lado, a la derecha o a la izquierda. */
  placement: "bottom" | "side";
  /** Con `bottom`, qué lado se alinea. */
  align?: "start" | "end";
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/**
 * Coloca una capa flotante junto al elemento que la abre, sin que se salga de la ventana, y la mueve con él.
 * `box` es la caja con `position: fixed`; `scroller`, lo que se desplaza dentro si no cabe entero.
 */
export function useFloating(
  anchor: RefObject<HTMLElement | null>,
  box: RefObject<HTMLElement | null>,
  scroller: RefObject<HTMLElement | null>,
  { placement, align = "start" }: FloatingOptions,
) {
  useLayoutEffect(() => {
    const update = () => {
      const [a, el, inner] = [anchor.current, box.current, scroller.current];
      if (!a || !el || !inner) return;
      const from = a.getBoundingClientRect();
      const { clientWidth, clientHeight } = document.documentElement;
      const width = el.offsetWidth;
      // El alto de todo su contenido, aunque ahora esté recortado.
      const height = Math.min(inner.scrollHeight + inner.offsetHeight - inner.clientHeight, parseFloat(getComputedStyle(inner).maxHeight) || Infinity);
      const room = clientHeight - MARGIN * 2;
      const maxLeft = clientWidth - MARGIN - width;

      let left: number;
      let top: number;
      let maxHeight = room;
      let under = placement === "bottom";
      if (placement === "side") {
        const menu = (a.closest("[data-menu-root]") ?? a).getBoundingClientRect();
        const right = menu.right + GAP;
        const before = menu.left - GAP - width;
        left = right <= maxLeft ? right : before;
        // Sin sitio a los lados, como en un móvil, va debajo de su opción.
        under = left < MARGIN;
        // Su primera opción queda a la altura de la que lo abre.
        top = clamp(from.top - (inner.offsetHeight - inner.clientHeight) / 2 - parseFloat(getComputedStyle(inner).paddingTop), MARGIN, Math.max(MARGIN, clientHeight - MARGIN - height));
      } else {
        left = align === "start" ? from.left : from.right - width;
        top = 0;
      }
      if (under) {
        const below = clientHeight - MARGIN - from.bottom - GAP;
        const above = from.top - GAP - MARGIN;
        const down = height <= below || below >= above;
        maxHeight = down ? below : above;
        top = down ? from.bottom + GAP : from.top - GAP - Math.min(height, above);
        if (placement === "side") left = from.left + MARGIN;
      }
      el.style.left = `${clamp(left, MARGIN, Math.max(MARGIN, maxLeft))}px`;
      el.style.top = `${top}px`;
      el.style.maxHeight = `${maxHeight}px`;
    };

    update();
    const resize = new ResizeObserver(update);
    if (anchor.current) resize.observe(anchor.current);
    if (box.current) resize.observe(box.current);
    // El scroll de dentro no la mueve.
    const onScroll = (event: Event) => !box.current?.contains(event.target as Node) && update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [anchor, box, scroller, placement, align]);
}
