/** Para qué sirve cada ancho del contenido de la página: `container` y `full`, con la descripción de los JSON. */
import container from "../../tokens/semantic/container.tokens.json";
import sizing from "../../tokens/semantic/sizing.tokens.json";
import { descriptions } from "./descriptions";

export const CONTENT_SIZES: Record<string, string> = { ...descriptions(container.container), full: sizing.sizing.full.$description };
