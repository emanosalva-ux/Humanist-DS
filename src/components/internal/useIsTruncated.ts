import { type RefObject, useEffect, useState } from "react";

/**
 * Hay corte si queda oculta al menos media línea. No basta con que sobre 1 px:
 * los trazos de una fuente pueden salirse del interlineado sin que falte texto.
 */
function measure(el: HTMLElement): boolean {
  return el.scrollHeight - el.clientHeight > parseFloat(getComputedStyle(el).lineHeight) / 2;
}

/**
 * Devuelve el texto completo de un elemento mientras `maxLines` lo corta, y
 * `undefined` si cabe entero. Vuelve a medir cuando cambian el tamaño del elemento,
 * su contenido, la carga de fuentes o `styleKey` (lo que cambia el aspecto del texto).
 */
export function useIsTruncated(
  ref: RefObject<HTMLElement | null>,
  { enabled, styleKey }: { enabled: boolean; styleKey: string },
): string | undefined {
  const [fullText, setFullText] = useState<string>();

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const update = () => setFullText(measure(el) ? (el.textContent ?? undefined) : undefined);

    // ResizeObserver también avisa al empezar a observar: hace la primera medida.
    const resize = new ResizeObserver(update);
    resize.observe(el);
    // El contenido puede cambiar sin que cambie el tamaño del elemento, que ya está cortado.
    const content = new MutationObserver(update);
    content.observe(el, { childList: true, characterData: true, subtree: true });
    document.fonts.addEventListener("loadingdone", update);

    return () => {
      resize.disconnect();
      content.disconnect();
      document.fonts.removeEventListener("loadingdone", update);
    };
  }, [ref, enabled, styleKey]);

  return enabled ? fullText : undefined;
}
