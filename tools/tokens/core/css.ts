/**
 * Proyecto → theme.css. No necesita ningún CSS de partida.
 *
 * Cada token es una variable `--coleccion-grupo-nombre`. Las referencias se
 * escriben con var(), así que el navegador las resuelve en cada elemento.
 */
import { cssOptions, type Collection, type CssOptions, type Project, type Token, type Value } from "./model";
import { slug } from "./names";
import { indexTokens, modeFor } from "./resolve";

export type Exported = { ok: true; css: string; warnings: string[] } | { ok: false; error: string };

/** Por tipo de clase: su grupo de variables en Tailwind y las clases que salen de él. */
const NAMESPACES: Record<Exclude<CssOptions["classes"], "none">, { variable: string; classes: string[] }> = {
  background: { variable: "background-color", classes: ["bg"] },
  text: { variable: "text-color", classes: ["text"] },
  border: { variable: "border-color", classes: ["border"] },
  all: { variable: "color", classes: ["bg", "text", "border", "fill", "stroke"] },
};

/** Grupos de variables de Tailwind que no son de color. */
const TAILWIND = /^--(text|font|spacing|radius|shadow|container|breakpoint|tracking|leading|ease|animate|blur)-/;

export const cssName = (text: string) => slug(text.replaceAll("_", "-"));
const comment = (text: string) => `/* ${text.replaceAll("*/", "* /")} */`;

export function toCss(p: Project): Exported {
  const index = indexTokens(p);
  if (!index.size) return { ok: false, error: "Aún no hay tokens que exportar" };

  // Nombres de variable, y choques entre ellos.
  const names = new Map<string, string>();
  const owners = new Map<string, string>();
  for (const { token, collection } of index.values()) {
    const [first, last] = [cssName(collection.name), cssName(token.path)];
    const label = `${collection.name} / ${token.path}`;
    if (!first || !last) return { ok: false, error: `${label} no se puede convertir en una variable. Usa letras o números` };
    const name = `--${first}-${last}`;
    const twin = owners.get(name);
    if (twin) return { ok: false, error: `${twin} y ${label} darían la misma variable, ${name}. Cambia uno de los nombres` };
    owners.set(name, label);
    names.set(token.id, name);
  }

  const write = (v: Value): string => {
    const percent = `${Number((v.alpha * 100).toFixed(2))}%`;
    if (v.kind === "ref") {
      const target = `var(${names.get(v.tokenId)})`;
      return v.alpha < 1 ? `color-mix(in srgb, ${target} ${percent}, transparent)` : target;
    }
    if (v.alpha === 1) return v.hex;
    const channels = [1, 3, 5].map((i) => parseInt(v.hex.slice(i, i + 2), 16)).join(" ");
    return `rgb(${channels} / ${percent})`;
  };

  /** Declaraciones de una colección en un modo. */
  const declare = (c: Collection, modeName: string, tokens: Token[]): string[] =>
    tokens.length
      ? [comment(c.name), ...tokens.map((t) => `${names.get(t.id)}: ${write(t.values[modeFor(c, modeName).id]!)};`)]
      : [];

  /** Atributo del que depende un token de una colección de un solo modo, si llega a una con varios. */
  const dependsOn = (t: Token, c: Collection): string | undefined => {
    let at = { token: t, collection: c };
    for (;;) {
      if (at.collection.modes.length > 1) return cssOptions(at.collection).attribute;
      const v = at.token.values[at.collection.modes[0]!.id]!;
      if (v.kind === "color") return undefined;
      at = index.get(v.tokenId)!;
    }
  };

  const blocks: string[] = [];
  const block = (selector: string, lines: string[]) => {
    if (lines.length) blocks.push(`${selector} {\n${lines.map((l) => `  ${l}`).join("\n")}\n}`);
  };

  const single = p.collections.filter((c) => c.modes.length === 1);
  const multiple = p.collections.filter((c) => c.modes.length > 1);
  const dependency = new Map(single.flatMap((c) => c.tokens.map((t) => [t.id, dependsOn(t, c)])));
  const within = (c: Collection, attribute: string | undefined) =>
    declare(c, c.modes[0]!.name, c.tokens.filter((t) => dependency.get(t.id) === attribute));

  block(":root", single.flatMap((c) => within(c, undefined)));

  for (const attribute of new Set(multiple.map((c) => cssOptions(c).attribute))) {
    const members = multiple.filter((c) => cssOptions(c).attribute === attribute);
    const modes = new Map(members.flatMap((c) => c.modes).map((m) => [slug(m.name), m.name]));
    let first = true;
    for (const [value, modeName] of modes) {
      const selector = `[${attribute}="${value}"]`;
      // Cada bloque declara todo, aunque no cambie: así un modo dentro de otro no hereda restos del de fuera.
      block(first ? `:root,\n${selector}` : selector, [
        ...members.flatMap((c) => declare(c, modeName, c.tokens)),
        ...single.flatMap((c) => within(c, attribute)),
      ]);
      first = false;
    }
  }

  // Clases de Tailwind.
  const theme: string[] = [];
  const classes = new Map<string, string>();
  for (const c of p.collections) {
    const kind = cssOptions(c).classes;
    if (kind === "none" || !c.tokens.length) continue;
    theme.push(comment(c.name));
    for (const t of c.tokens) {
      const label = `${c.name} / ${t.path}`;
      for (const prefix of NAMESPACES[kind].classes) {
        const name = `${prefix}-${cssName(t.path)}`;
        const twin = classes.get(name);
        if (twin) return { ok: false, error: `${twin} y ${label} darían la misma clase, ${name}. Cambia uno de los nombres` };
        classes.set(name, label);
      }
      theme.push(`--${NAMESPACES[kind].variable}-${cssName(t.path)}: var(${names.get(t.id)});`);
    }
  }
  block("@theme inline", theme);

  const warnings = [...names.values()]
    .filter((name) => TAILWIND.test(name))
    .map((name) => `${name} usa un nombre reservado de Tailwind y puede cambiar otros estilos. Cambia el nombre de la colección`);

  const header = `/*
 * ${p.name.replaceAll("*/", "* /")}
 * Generado con el gestor de tokens. No lo edites a mano: los cambios se pierden al volver a exportar.${
   theme.length ? "\n * Impórtalo después de Tailwind." : ""
 }
 */`;
  return { ok: true, css: `${[header, ...blocks].join("\n\n")}\n`, warnings };
}
