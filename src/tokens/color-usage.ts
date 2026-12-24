/**
 * Para qué sirve cada token de color: la descripción que lleva en los JSON del tema base.
 * Foundations/Colors la muestra junto a su clase, y un test exige que todo token la tenga.
 * Clave: nombre del token sin los guiones iniciales.
 */
import background from "../../tokens/semantic/themes/light/background.tokens.json";
import border from "../../tokens/semantic/themes/light/border.tokens.json";
import chart from "../../tokens/semantic/themes/light/chart.tokens.json";
import effect from "../../tokens/semantic/themes/light/effect.tokens.json";
import foreground from "../../tokens/semantic/themes/light/foreground.tokens.json";
import { descriptions } from "./descriptions";

export const COLOR_USAGE: Record<string, string> = Object.fromEntries(
  Object.entries({ ...background, ...foreground, ...border, ...chart, ...effect }).flatMap(([group, tokens]) =>
    Object.entries(descriptions(tokens)).map(([name, usage]) => [`${group}-${name}`, usage]),
  ),
);
