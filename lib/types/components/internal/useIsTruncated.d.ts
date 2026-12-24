import { type RefObject } from "react";
/**
 * Devuelve el texto completo de un elemento mientras `maxLines` lo corta, y
 * `undefined` si cabe entero. Vuelve a medir cuando cambian el tamaño del elemento,
 * su contenido, la carga de fuentes o `styleKey` (lo que cambia el aspecto del texto).
 */
export declare function useIsTruncated(ref: RefObject<HTMLElement | null>, { enabled, styleKey }: {
    enabled: boolean;
    styleKey: string;
}): string | undefined;
