/**
 * Puente con Humanist: lee los colores de theme.css y le lleva los cambios de
 * un proyecto tocando solo las líneas afectadas.
 *
 * El id de un token importado es su variable (`--background-surface`). Así se
 * reconoce un renombre, y un token nuevo se distingue porque su id no lo es.
 */
import { contrast, resolveColor } from "../../../src/tokens/color";
import { MIN, PAIRS } from "../../../src/tokens/contrast-pairs";
import { parseTheme, type Mode as ThemeMode, type ThemeModel } from "../../../src/tokens/parse-theme";
import { parseColor } from "../core/color";
import { cssName } from "../core/css";
import type { Collection, CssOptions, Project, Token, Value } from "../core/model";
import { newId } from "../core/model";
import { validate } from "../core/operations";
import { matchingMode } from "../core/resolve";

const PALETTE = "palette";

/** Colecciones de Humanist, en orden: cómo empieza la variable de su clase y qué clase da. */
const COLLECTIONS: Record<string, { classVar?: string; classes: CssOptions["classes"] }> = {
  [PALETTE]: { classes: "none" },
  background: { classVar: "--background-color-", classes: "background" },
  foreground: { classVar: "--text-color-", classes: "text" },
  border: { classVar: "--border-color-", classes: "border" },
  // Sus clases llevan «chart» (`bg-chart-brand`), que al exportar aparte se perdería y chocaría con `bg-brand`.
  chart: { classVar: "--color-chart-", classes: "none" },
  effect: { classes: "none" },
};

const MODES = { [PALETTE]: ["Valor"] } as Record<string, string[]>;
const modesOf = (collection: string) => MODES[collection] ?? ["Light", "Dark"];

// --------------------------------------------------------------- Importar

export function importTheme(css: string): { ok: true; project: Project } | { ok: false; error: string } {
  const model = parseTheme(css);
  const read: Array<{ name: string; vars: Array<{ leaf: string; values: string[] }> }> = Object.keys(COLLECTIONS).map(
    (name) => ({
      name,
      vars:
        name === PALETTE
          ? Object.entries(model.palette).map(([leaf, value]) => ({ leaf, values: [value] }))
          : model.tokens
              .filter((t) => t.category === name)
              .map((t) => ({ leaf: t.name.slice(name.length + 1), values: [t.light, t.dark] })),
    }),
  );

  const problems: string[] = [];
  const collections: Collection[] = read
    .filter((c) => c.vars.length)
    .map(({ name, vars }) => {
      const modes = modesOf(name).map((mode) => ({ id: newId(), name: mode }));
      const pathOf = grouping(vars.map((v) => v.leaf), name === PALETTE ? 1 : 2);
      const tokens = vars.map(({ leaf, values }): Token => {
        const id = `--${name}-${leaf}`;
        const entries = modes.map((m, i) => {
          const value = readValue(values[i]!, model);
          if (!value) problems.push(`${id}: ${values[i] || "sin valor en Dark"}`);
          return [m.id, value ?? { kind: "color", hex: "#000000", alpha: 1 }] as const;
        });
        return { id, path: pathOf(leaf), description: "", values: Object.fromEntries(entries) };
      });
      return { id: newId(), name, modes, tokens, css: { attribute: "data-theme", classes: COLLECTIONS[name]!.classes } };
    });

  if (!collections.length) return { ok: false, error: "theme.css no tiene colores que se puedan importar" };
  if (problems.length) return { ok: false, error: `Hay valores de theme.css que no se pueden leer. ${problems.join(" · ")}` };
  const project: Project = { name: "Humanist", collections };
  const ids = new Set(collections.flatMap((c) => c.tokens.map((t) => t.id)));
  const lost = collections.flatMap((c) => c.tokens).find((t) => Object.values(t.values).some((v) => v.kind === "ref" && !ids.has(v.tokenId)));
  if (lost) return { ok: false, error: `${lost.id} apunta a una variable que no existe en theme.css` };
  const error = validate(project);
  if (error) return { ok: false, error };
  return { ok: true, project: { ...project, source: valuesOf(project) } };
}

/**
 * Agrupa por la primera palabra cuando la comparten varios tokens y ninguno se llama así:
 * un token no puede ser también un grupo.
 */
function grouping(leaves: string[], min: number): (leaf: string) => string {
  const all = new Set(leaves);
  const count = new Map<string, number>();
  for (const leaf of leaves) {
    const [first, ...rest] = leaf.split("-");
    if (rest.length) count.set(first!, (count.get(first!) ?? 0) + 1);
  }
  return (leaf) => {
    const [first, ...rest] = leaf.split("-");
    return rest.length && !all.has(first!) && count.get(first!)! >= min ? `${first}/${rest.join("-")}` : leaf;
  };
}

/** Las formas que usa theme.css: hex, var(…) y color-mix(…) con transparencia. */
function readValue(text: string, model: ThemeModel): Value | undefined {
  const color = text.startsWith("#") ? parseColor(text) : undefined;
  if (color) return { kind: "color", ...color };
  const ref = text.match(/^var\((--[\w-]+)\)$/);
  if (ref) return { kind: "ref", tokenId: ref[1]!, alpha: 1 };
  const mix = text.match(/^color-mix\(in srgb, var\((--[\w-]+)\) (?:var\(--alpha-(\d+)\)|([\d.]+)%), transparent\)$/);
  if (!mix) return undefined;
  const percent = mix[2] !== undefined ? parseFloat(model.alpha[mix[2]] ?? "") : Number(mix[3]);
  return Number.isFinite(percent) ? { kind: "ref", tokenId: mix[1]!, alpha: percent / 100 } : undefined;
}

// ---------------------------------------------------------------- Valores

type NameOf = (tokenId: string) => string;

const percentOf = (alpha: number) => Number((alpha * 100).toFixed(2));

/** Valor como texto de theme.css. También sirve para comparar dos valores. */
function writeValue(v: Value, nameOf: NameOf, alphas: ReadonlyMap<number, string>): string {
  if (v.kind === "color") return v.alpha < 1 ? `${v.hex} ${percentOf(v.alpha)}%` : v.hex;
  const target = `var(${nameOf(v.tokenId)})`;
  if (v.alpha === 1) return target;
  const step = alphas.get(percentOf(v.alpha));
  return `color-mix(in srgb, ${target} ${step ? `var(--alpha-${step})` : `${percentOf(v.alpha)}%`}, transparent)`;
}

/** Valores de un proyecto recién leído, por variable. La opacidad va en % para no depender de los pasos. */
function valuesOf(p: Project): Record<string, string[]> {
  return Object.fromEntries(
    p.collections.flatMap((c) =>
      c.tokens.map((t) => [t.id, c.modes.map((m) => writeValue(t.values[m.id]!, (id) => id, new Map()))]),
    ),
  );
}

const same = (a: string[] | undefined, b: string[] | undefined) => a !== undefined && b !== undefined && a.join("|") === b.join("|");

// ------------------------------------------------------------- Actualizar

export type Change =
  | { kind: "update"; name: string; mode: string; before: string; after: string }
  | { kind: "create"; name: string; values: Array<{ mode: string; value: string }> }
  | { kind: "rename"; name: string; from: string };

export interface Plan {
  ok: true;
  /** theme.css con los cambios. */
  css: string;
  changes: Change[];
  /** Eliminados en el proyecto: siguen en theme.css. */
  removed: string[];
  notes: string[];
  /** Pares que cumplían el contraste mínimo y dejarían de cumplirlo. */
  contrast: string[];
  /** El proyecto, enlazado con el theme.css nuevo. Es el que hay que guardar tras aplicar. */
  project: Project;
}

export function planUpdate(css: string, p: Project): Plan | { ok: false; errors: string[] } {
  if (!p.source) return { ok: false, errors: ["Este proyecto no se ha importado de Humanist"] };
  const read = importTheme(css);
  if (!read.ok) return { ok: false, errors: [read.error] };
  const base = p.source;
  const theme = read.project.source!;
  const alphas = new Map(Object.entries(parseTheme(css).alpha).map(([step, value]) => [parseFloat(value), step]));
  const errors: string[] = [];
  const notes: string[] = [];

  const items: Array<{ token: Token; collection: Collection; modeIds: string[]; name: string }> = [];
  for (const [name] of Object.entries(COLLECTIONS)) {
    const collection = p.collections.find((c) => c.name === name);
    if (!collection) {
      if (Object.keys(base).some((v) => v.startsWith(`--${name}-`)))
        errors.push(`Falta la colección ${name}. En Humanist las colecciones no se renombran ni se eliminan`);
      continue;
    }
    const wanted = modesOf(name);
    const modes = wanted.map((m) => (wanted.length === 1 ? collection.modes[0] : matchingMode(collection, m)));
    const lost = wanted.filter((_, i) => !modes[i]);
    if (lost.length) {
      errors.push(`A ${name} le falta el modo ${lost.join(" y ")}. Humanist solo usa Light y Dark`);
      continue;
    }
    const extra = collection.modes.filter((m) => !modes.includes(m));
    if (extra.length) notes.push(`El modo ${extra.map((m) => m.name).join(", ")} de ${name} no se lleva a Humanist`);
    for (const token of collection.tokens)
      items.push({ token, collection, modeIds: modes.map((m) => m!.id), name: `--${name}-${cssName(token.path)}` });
  }
  for (const c of p.collections)
    if (!(c.name in COLLECTIONS)) notes.push(`La colección ${c.name} no se lleva a Humanist, porque allí no existe`);

  const itemById = new Map(items.map((i) => [i.token.id, i]));
  const finalName: NameOf = (id) => itemById.get(id)?.name ?? id;
  const owner = new Map<string, string>();
  for (const { token, collection, name } of items) {
    const label = `${collection.name} / ${token.path}`;
    if (!cssName(token.path)) errors.push(`${label} no se puede convertir en una variable. Usa letras o números`);
    else if (owner.has(name)) errors.push(`${owner.get(name)} y ${label} darían la misma variable, ${name}`);
    owner.set(name, label);
  }

  const renames = new Map<string, string>();
  const updates = new Map<string, string[]>(); // variable actual → valores nuevos (undefined si no cambia)
  const creations: typeof items = [];
  const changes: Change[] = [];

  for (const item of items) {
    const { token, collection, modeIds, name } = item;
    const values = modeIds.map((id) => token.values[id]!);
    const compare = (nameOf: NameOf) => values.map((v) => writeValue(v, nameOf, new Map()));
    const known = token.id.startsWith("--");
    // Variable que le corresponde hoy en theme.css.
    let current = token.id in theme ? token.id : undefined;
    if (!current && name in theme && !itemById.has(name)) {
      // Un token nuevo o renombrado cuyo nombre ya está allí: o ya se aplicó, o sustituye a uno eliminado aquí.
      if (same(compare(finalName), theme[name])) continue;
      if (name in base && !known) current = name;
      else {
        errors.push(`${name} ya existe en theme.css con otro valor`);
        continue;
      }
    }
    if (!current && known) {
      errors.push(`${token.id} ya no está en theme.css. Vuelve a importarlo para partir de lo que hay ahora`);
      continue;
    }

    const mine = compare((id) => id);
    const original = current ? (base[current] ?? theme[current]) : undefined;
    const changed = !current || !(same(mine, original) || same(mine, theme[current]));
    if (changed && current && !same(theme[current], original)) {
      errors.push(`${current} ha cambiado aquí y también en theme.css. Vuelve a importarlo y repite ese cambio`);
      continue;
    }
    if (changed) {
      const problem = valueProblem(collection.name, name, values, itemById, alphas);
      if (problem) {
        errors.push(problem);
        continue;
      }
    }
    const written = values.map((v) => writeValue(v, finalName, alphas));
    if (!current) {
      if (collection.name === "effect") {
        errors.push(`${name} no se puede crear desde aquí: un token de effect necesita también una sombra o una clase que lo use`);
        continue;
      }
      creations.push(item);
      changes.push({ kind: "create", name, values: written.map((value, i) => ({ mode: modesOf(collection.name)[i]!, value })) });
      continue;
    }
    if (current !== name) {
      if (name in theme && !itemById.has(name)) {
        errors.push(`${name} ya existe en theme.css. Elige otro nombre para ${current}`);
        continue;
      }
      renames.set(current, name);
      changes.push({ kind: "rename", name, from: current });
    }
    if (changed) {
      updates.set(current, written);
      const before = values.map((_, i) => theme[current]![i]!);
      written.forEach((after, i) => {
        if (mine[i] !== before[i])
          changes.push({ kind: "update", name, mode: modesOf(collection.name)[i]!, before: pretty(before[i]!, alphas), after });
      });
    }
  }
  if (errors.length) return { ok: false, errors };

  const kept = new Set(items.map((i) => (i.token.id in theme ? i.token.id : i.name)));
  const removed = Object.keys(base).filter((v) => v in theme && !kept.has(v) && !renames.has(v));

  const next = changes.length
    ? rewrite(css, {
        renames,
        updates,
        creations: creations.map(({ token, collection, modeIds, name }) => ({
          id: token.id,
          name,
          collection: collection.name,
          values: modeIds.map((id) => writeValue(token.values[id]!, finalName, alphas)),
          near: neighbours(items, token.id),
        })),
      })
    : css;

  // Última comprobación: lo escrito debe leerse igual que el proyecto.
  const check = importTheme(next);
  if (!check.ok) return { ok: false, errors: [check.error] };
  for (const { token, modeIds, name } of items) {
    const touched = updates.has(token.id) || renames.has(token.id) || creations.some((c) => c.token.id === token.id);
    const expected = modeIds.map((id) => writeValue(token.values[id]!, finalName, new Map()));
    if (touched && (updates.has(token.id) || !renames.has(token.id)) && !same(expected, check.project.source![name]))
      return { ok: false, errors: [`No se ha podido escribir ${name} en theme.css. No se ha cambiado nada`] };
  }

  return {
    ok: true,
    css: next,
    changes,
    removed,
    notes,
    contrast: brokenContrast(css, next),
    project: relink(p, finalName, new Set(itemById.keys()), check.project.source!),
  };
}

const pretty = (text: string, alphas: ReadonlyMap<number, string>) =>
  text.replace(/ ([\d.]+)%, transparent\)$/, (all, n: string) => {
    const step = alphas.get(Number(n));
    return step ? ` var(--alpha-${step}), transparent)` : all;
  });

/** Por qué unos valores no encajan en las capas de Humanist. */
function valueProblem(
  collection: string,
  name: string,
  values: Value[],
  items: ReadonlyMap<string, { collection: Collection }>,
  alphas: ReadonlyMap<number, string>,
): string | undefined {
  for (const v of values) {
    if (collection === PALETTE) {
      if (v.kind === "ref" || v.alpha < 1) return `${name} debe ser un color propio y opaco, como todos los de la paleta`;
      continue;
    }
    if (v.kind === "color") return `${name} tiene un color suelto. En Humanist debe apuntar a un tono de la paleta`;
    if (items.get(v.tokenId)?.collection.name !== PALETTE) return `${name} debe apuntar a un tono de la paleta`;
    if (v.alpha < 1 && !alphas.has(percentOf(v.alpha)))
      return `${name} usa una opacidad del ${percentOf(v.alpha)} %, que no existe en Humanist`;
  }
  return undefined;
}

/** Ids junto a los que colocar un token nuevo, del más al menos cercano: los de su grupo y los de su colección. */
function neighbours(items: Array<{ token: Token; collection: Collection; name: string }>, id: string): string[] {
  const at = items.findIndex((i) => i.token.id === id);
  const { collection, token } = items[at]!;
  const groupOf = (path: string) => path.slice(0, Math.max(0, path.lastIndexOf("/")));
  const before = items.slice(0, at).reverse().filter((i) => i.collection === collection);
  const after = items.slice(at + 1).filter((i) => i.collection === collection);
  const group = groupOf(token.path);
  const inGroup = (i: { token: Token }) => groupOf(i.token.path) === group;
  return [...before.filter(inGroup), ...before.filter((i) => !inGroup(i)), ...after].map((i) => i.token.id);
}

function relink(p: Project, finalName: NameOf, ids: ReadonlySet<string>, source: Record<string, string[]>): Project {
  // En dos tiempos: con un intercambio de nombres, el id nuevo de uno es el viejo del otro.
  const id = (old: string) => (ids.has(old) ? finalName(old) : old);
  return {
    ...p,
    source,
    collections: p.collections.map((c) => ({
      ...c,
      tokens: c.tokens.map((t) => ({
        ...t,
        id: id(t.id),
        values: Object.fromEntries(
          Object.entries(t.values).map(([m, v]) => [m, v.kind === "ref" ? { ...v, tokenId: id(v.tokenId) } : v]),
        ),
      })),
    })),
  };
}

function brokenContrast(before: string, after: string): string[] {
  const [a, b] = [parseTheme(before), parseTheme(after)];
  const ratio = (model: ThemeModel, pair: (typeof PAIRS)[number], mode: ThemeMode) => {
    const get = (name: string) => resolveColor(model.tokens.find((t) => t.name === name)![mode], mode, model);
    try {
      return contrast(get(pair.fg), get(pair.bg), pair.over ? get(pair.over) : undefined);
    } catch {
      return undefined; // un token renombrado todavía no está en la tabla de pares
    }
  };
  return PAIRS.flatMap((pair) =>
    (["light", "dark"] as const).flatMap((mode) => {
      const [was, is] = [ratio(a, pair, mode), ratio(b, pair, mode)];
      const min = MIN[pair.kind];
      return was !== undefined && is !== undefined && was >= min && is < min
        ? [`${pair.fg} sobre ${pair.bg} en ${mode}: ${is.toFixed(2)}:1, y el mínimo es ${min}:1`]
        : [];
    }),
  );
}

// ----------------------------------------------------- Escribir theme.css

interface Edits {
  renames: ReadonlyMap<string, string>;
  updates: ReadonlyMap<string, string[]>;
  creations: Array<{ id: string; name: string; collection: string; values: string[]; near: string[] }>;
}

interface Decl {
  name: string;
  nameAt: number;
  value: string;
  valueAt: number;
  valueEnd: number;
}

/** Cambia el texto en posiciones exactas: lo que no se edita queda byte a byte igual. */
function rewrite(css: string, { renames, updates, creations }: Edits): string {
  // Comentarios en blanco, con la misma longitud: las posiciones coinciden con las del original.
  const code = css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\r\n]/g, " "));
  const blocks = readBlocks(code);
  const palette = blocks.filter((b) => b.prelude === ":root");
  const light = blocks.filter((b) => b.prelude === ':root,[data-theme="light"]');
  const dark = blocks.filter((b) => b.prelude === '[data-theme="dark"]');
  const inline = blocks.filter((b) => b.prelude === "@themeinline");
  const eol = css.includes("\r\n") ? "\r\n" : "\n";

  const edits: Array<{ at: number; end: number; text: string }> = [];
  const placesOf = (collection: string) => (collection === PALETTE ? [palette] : [light, dark]);
  const find = (where: typeof blocks, name: string) => where.flatMap((b) => b.decls).filter((d) => d.name === name).at(-1);

  // Valores.
  for (const [name, values] of updates)
    placesOf(name.split("-")[2]!).forEach((where, i) => {
      const decl = find(where, name);
      if (decl) edits.push({ at: decl.valueAt, end: decl.valueEnd, text: values[i]! });
    });
  const replaced = [...edits];

  // Renombres: la variable en todo el archivo, y las clases que salen de ella.
  for (const m of code.matchAll(/--[a-zA-Z0-9_-]+/g)) {
    const next = renames.get(m[0]);
    if (next && !replaced.some((e) => m.index >= e.at && m.index < e.end))
      edits.push({ at: m.index, end: m.index + m[0].length, text: next });
  }
  for (const d of inline.flatMap((b) => b.decls)) {
    const old = d.value.match(/^var\((--[\w-]+)\)$/)?.[1];
    const next = old && renames.get(old);
    if (!next || renames.has(d.name)) continue;
    const [leaf, nextLeaf] = [old, next].map((n) => n.split("-").slice(3).join("-")) as [string, string];
    if (d.name.endsWith(`-${leaf}`))
      edits.push({ at: d.nameAt, end: d.nameAt + d.name.length, text: d.name.slice(0, -leaf.length) + nextLeaf });
  }

  // Tokens nuevos: una línea debajo del vecino más cercano. `anchors` recuerda dónde quedó cada uno.
  const lineEnd = (at: number) => {
    const n = css.indexOf("\n", at);
    return n < 0 ? css.length : css[n - 1] === "\r" ? n - 1 : n;
  };
  const indentAt = (at: number) => css.slice(css.lastIndexOf("\n", at) + 1, at).match(/^\s*/)![0];
  type Anchor = { at: number; indent: string };
  const insert = (anchor: Anchor, name: string, value: string) =>
    edits.push({ at: anchor.at, end: anchor.at, text: `${eol}${anchor.indent}${name}: ${value};` });
  const anchorOf = (d: Decl): Anchor => ({ at: lineEnd(d.valueEnd), indent: indentAt(d.nameAt) });

  const created = new Map<string, Array<Anchor | undefined>>();
  for (const { id: ownId, name, collection, values, near } of creations) {
    const { classVar } = COLLECTIONS[collection]!;
    const places = [...placesOf(collection), ...(classVar ? [inline] : [])];
    const anchors = places.map((where, i) => {
      for (const id of near) {
        const earlier = created.get(id)?.[i];
        if (earlier) return earlier;
        const decl =
          where === inline ? inline.flatMap((b) => b.decls).find((d) => d.value === `var(${id})`) : find(where, id);
        if (decl) return anchorOf(decl);
      }
      return undefined;
    });
    const leaf = name.slice(`--${collection}-`.length);
    anchors.forEach((anchor, i) => {
      if (!anchor) return; // sin vecino no se escribe: la comprobación final lo detecta
      if (places[i] === inline) insert(anchor, `${classVar}${leaf}`, `var(${name})`);
      else insert(anchor, name, values[i]!);
    });
    created.set(ownId, anchors);
  }

  // De arriba abajo; a igual posición, en el orden en que se añadieron.
  edits.sort((x, y) => x.at - y.at);
  let out = "";
  let from = 0;
  for (const e of edits) {
    out += css.slice(from, e.at) + e.text;
    from = e.end;
  }
  return out + css.slice(from);
}

/** Bloques de primer nivel con sus declaraciones y la posición de cada una. */
function readBlocks(code: string): Array<{ prelude: string; decls: Decl[] }> {
  const blocks: Array<{ prelude: string; decls: Decl[] }> = [];
  let start = 0;
  for (let i = 0; i < code.length; i++) {
    if (code[i] === ";") start = i + 1;
    if (code[i] !== "{") continue;
    let end = i + 1;
    for (let depth = 1; end < code.length && depth; end++) depth += code[end] === "{" ? 1 : code[end] === "}" ? -1 : 0;
    const decls = [...code.slice(i + 1, end - 1).matchAll(/(--[\w*-]+)(\s*:\s*)([^;{}]*?)\s*;/g)].map((m): Decl => {
      const nameAt = i + 1 + m.index;
      const valueAt = nameAt + m[1]!.length + m[2]!.length;
      return { name: m[1]!, nameAt, value: m[3]!, valueAt, valueEnd: valueAt + m[3]!.length };
    });
    blocks.push({ prelude: code.slice(start, i).replace(/\s+/g, ""), decls });
    start = end;
    i = end - 1;
  }
  return blocks;
}
