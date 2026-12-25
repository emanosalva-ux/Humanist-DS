/**
 * Para qué sirve cada estilo de texto: la descripción que lleva en los JSON. Un test exige que todo
 * estilo la tenga.
 */
import typography from "../../tokens/semantic/typography.tokens.json";
import { descriptions } from "./descriptions";

export const TYPE_USAGE: Record<string, string> = descriptions(typography.text);

/**
 * Uso propio de una variante de peso, cuando difiere del uso general de su
 * tamaño. Clave: `<tamaño>/<peso>`. Sin entrada, la variante hereda el uso del
 * tamaño (el peso solo cambia el énfasis).
 */
export const TYPE_VARIANT_USAGE: Record<string, string> = {
  "sm/semibold": "Solo el texto de los botones. Siempre con tracking-wide",
  "sm/bold": "Énfasis, estados y etiqueta que nombra un campo. Ej.: badge",
};
