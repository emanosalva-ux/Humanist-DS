/** Modelo de un proyecto de tokens de color. TS puro: ni React, ni disco, ni theme.css. */

/** Un color propio o una referencia a otro token. `alpha` va de 0 a 1. */
export type Value =
  | { kind: "color"; hex: string; alpha: number } // hex "#rrggbb" en minúsculas
  | { kind: "ref"; tokenId: string; alpha: number }; // alpha 1 = el color tal cual

export interface Mode {
  id: string;
  name: string;
}

export interface Token {
  id: string;
  /** Nombre con sus grupos: "fondo/principal". Los grupos existen mientras tengan tokens. */
  path: string;
  description: string;
  /** Un valor por modo. Clave: `Mode.id`. */
  values: Record<string, Value>;
}

/** Cómo se exporta una colección a CSS. */
export interface CssOptions {
  /** Atributo HTML que elige el modo: `data-theme`. Solo cuenta si hay varios modos. */
  attribute: string;
  /** Clases de Tailwind que genera. */
  classes: "none" | "background" | "text" | "border" | "all";
}

export const CLASS_KINDS: ReadonlyArray<CssOptions["classes"]> = ["none", "background", "text", "border", "all"];

export const cssOptions = (c: Collection): CssOptions => c.css ?? { attribute: "data-theme", classes: "none" };

export interface Collection {
  id: string;
  name: string;
  /** Siempre hay al menos uno. El primero es el modo por defecto. */
  modes: Mode[];
  tokens: Token[];
  /** Sin ellas se usan las de `cssOptions`. */
  css?: CssOptions;
}

export interface Project {
  name: string;
  collections: Collection[];
  /**
   * Solo en un proyecto importado de Humanist: los valores de theme.css la última vez que
   * se leyó o se actualizó, por variable. Sirven para saber qué ha cambiado en cada lado.
   */
  source?: Record<string, string[]>;
}

export const newId = (): string => crypto.randomUUID();

export const createProject = (name: string): Project => ({ name: name.trim(), collections: [] });
