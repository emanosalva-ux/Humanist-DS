/**
 * Todas las acciones sobre un proyecto. Ninguna modifica el que recibe:
 * devuelven otro, ya comprobado, o el motivo por el que no se puede.
 */
import { CLASS_KINDS, newId, type Collection, type CssOptions, type Project, type Token, type Value } from "./model";
import { freeName, nameError, slug } from "./names";
import { findCycle, indexTokens, matchingMode, resolveValue } from "./resolve";

export type Result = { ok: true; project: Project } | { ok: false; error: string };

const fail = (error: string): Result => ({ ok: false, error });

const cleanPath = (path: string) =>
  path
    .split("/")
    .map((part) => part.trim())
    .join("/");

/** Comprueba lo que rompería el archivo. Devuelve el primer problema. */
export function validate(p: Project): string | undefined {
  if (!p.name.trim()) return "Escribe un nombre para el proyecto";
  const collections = new Map<string, string>();
  for (const c of p.collections) {
    const bad = nameError(c.name, { path: false });
    if (bad) return bad;
    const twin = collections.get(slug(c.name));
    if (twin !== undefined) return `Ya existe una colección llamada ${twin}`;
    collections.set(slug(c.name), c.name);

    if (c.css && !/^data(-[a-z0-9]+)+$/.test(c.css.attribute))
      return `El atributo de ${c.name} debe empezar por data- y llevar solo minúsculas, números y guiones`;
    if (c.css && !CLASS_KINDS.includes(c.css.classes)) return `${c.name} tiene un tipo de clase que no existe`;

    if (!c.modes.length) return `${c.name} necesita al menos un modo`;
    const modes = new Map<string, string>();
    for (const m of c.modes) {
      const badMode = nameError(m.name, { path: false });
      if (badMode) return badMode;
      const twinMode = modes.get(slug(m.name));
      if (twinMode !== undefined) return `Ya existe un modo llamado ${twinMode}`;
      modes.set(slug(m.name), m.name);
    }

    const names = new Map<string, string>();
    const groups = new Set<string>();
    for (const t of c.tokens) {
      const badToken = nameError(t.path, { path: true });
      if (badToken) return badToken;
      const twinToken = names.get(slug(t.path));
      if (twinToken !== undefined) return `Ya existe un token llamado ${twinToken}`;
      names.set(slug(t.path), t.path);
      const parts = t.path.split("/");
      for (let i = 1; i < parts.length; i++) groups.add(parts.slice(0, i).join("/"));
    }
    const both = c.tokens.find((t) => groups.has(t.path));
    if (both) return `${both.path} no puede ser un token y un grupo a la vez`;
  }
  const cycle = findCycle(p);
  if (cycle) return `Referencia circular: ${cycle.path} acabaría apuntándose a sí mismo`;
  return undefined;
}

function commit(project: Project): Result {
  const error = validate(project);
  return error ? fail(error) : { ok: true, project };
}

const mapCollections = (p: Project, fn: (c: Collection) => Collection): Project => ({
  ...p,
  collections: p.collections.map(fn),
});

const editCollection = (p: Project, id: string, fn: (c: Collection) => Collection): Project =>
  mapCollections(p, (c) => (c.id === id ? fn(c) : c));

const editToken = (p: Project, id: string, fn: (t: Token) => Token): Project =>
  mapCollections(p, (c) =>
    c.tokens.some((t) => t.id === id) ? { ...c, tokens: c.tokens.map((t) => (t.id === id ? fn(t) : t)) } : c,
  );

function reorder<T extends { id: string }>(list: T[], id: string, toIndex: number): T[] {
  const item = list.find((x) => x.id === id);
  if (!item) return list;
  const rest = list.filter((x) => x.id !== id);
  rest.splice(Math.max(0, Math.min(rest.length, toIndex)), 0, item);
  return rest;
}

const mapValues = (t: Token, fn: (v: Value, modeId: string) => Value): Token => ({
  ...t,
  values: Object.fromEntries(Object.entries(t.values).map(([id, v]) => [id, fn(v, id)])),
});

/** Tras eliminar tokens, todos los demás conservan el color que tenían en `before`. */
function detach(before: Project, after: Project): Project {
  const alive = indexTokens(after);
  const index = indexTokens(before);

  // 1. Quien apuntaba a un token eliminado se queda con su color.
  const loose = mapCollections(after, (c) => {
    const modeName = new Map(c.modes.map((m) => [m.id, m.name]));
    return {
      ...c,
      tokens: c.tokens.map((t) =>
        mapValues(t, (v, modeId) =>
          v.kind === "color" || alive.has(v.tokenId)
            ? v
            : { kind: "color", ...resolveValue(before, v, modeName.get(modeId)!, index) },
        ),
      ),
    };
  });

  // 2. Un token de un solo modo no puede guardar los dos colores que daba. Si alguien llegaba
  // a través de él y vería otro color, también se queda con el suyo.
  const now = indexTokens(loose);
  return mapCollections(loose, (c) => {
    const modeName = new Map(c.modes.map((m) => [m.id, m.name]));
    return {
      ...c,
      tokens: c.tokens.map((t) =>
        mapValues(t, (v, modeId) => {
          const mode = modeName.get(modeId)!;
          // Si el destino tiene este modo, el arreglo se hace allí y la referencia sigue valiendo.
          if (v.kind === "color" || matchingMode(now.get(v.tokenId)!.collection, mode)) return v;
          const was = resolveValue(before, v, mode, index);
          const is = resolveValue(loose, v, mode, now);
          return was.hex === is.hex && was.alpha === is.alpha ? v : { kind: "color", ...was };
        }),
      ),
    };
  });
}

export const renameProject = (p: Project, name: string): Result => commit({ ...p, name: name.trim() });

export const addCollection = (p: Project, name: string, id = newId()): Result =>
  commit({
    ...p,
    collections: [
      ...p.collections,
      { id, name: name.trim(), modes: [{ id: newId(), name: "Valor" }], tokens: [] },
    ],
  });

export const renameCollection = (p: Project, id: string, name: string): Result =>
  commit(editCollection(p, id, (c) => ({ ...c, name: name.trim() })));

export const moveCollection = (p: Project, id: string, toIndex: number): Result =>
  commit({ ...p, collections: reorder(p.collections, id, toIndex) });

export const removeCollection = (p: Project, id: string): Result =>
  commit(detach(p, { ...p, collections: p.collections.filter((c) => c.id !== id) }));

export const setCssOptions = (p: Project, id: string, css: CssOptions): Result =>
  commit(editCollection(p, id, (c) => ({ ...c, css: { ...css, attribute: css.attribute.trim() } })));

export const addMode = (p: Project, collectionId: string, name: string, id = newId()): Result =>
  commit(
    editCollection(p, collectionId, (c) => {
      const mode = { id, name: name.trim() };
      const first = c.modes[0]!.id;
      return {
        ...c,
        modes: [...c.modes, mode],
        tokens: c.tokens.map((t) => ({ ...t, values: { ...t.values, [mode.id]: t.values[first]! } })),
      };
    }),
  );

export const renameMode = (p: Project, collectionId: string, modeId: string, name: string): Result =>
  commit(
    editCollection(p, collectionId, (c) => ({
      ...c,
      modes: c.modes.map((m) => (m.id === modeId ? { ...m, name: name.trim() } : m)),
    })),
  );

export const removeMode = (p: Project, collectionId: string, modeId: string): Result =>
  commit(
    editCollection(p, collectionId, (c) => ({
      ...c,
      modes: c.modes.filter((m) => m.id !== modeId),
      tokens: c.tokens.map((t) => ({
        ...t,
        values: Object.fromEntries(Object.entries(t.values).filter(([id]) => id !== modeId)),
      })),
    })),
  );

export const addToken = (p: Project, collectionId: string, path: string, id = newId()): Result =>
  commit(
    editCollection(p, collectionId, (c) => {
      const black: Value = { kind: "color", hex: "#000000", alpha: 1 };
      const values = Object.fromEntries(c.modes.map((m) => [m.id, black]));
      return { ...c, tokens: [...c.tokens, { id, path: cleanPath(path), description: "", values }] };
    }),
  );

export const renameToken = (p: Project, tokenId: string, path: string): Result =>
  commit(editToken(p, tokenId, (t) => ({ ...t, path: cleanPath(path) })));

export const duplicateToken = (p: Project, tokenId: string): Result =>
  commit(
    mapCollections(p, (c) => {
      const at = c.tokens.findIndex((t) => t.id === tokenId);
      if (at < 0) return c;
      const source = c.tokens[at]!;
      const path = freeName(`${source.path} copia`, c.tokens.map((t) => t.path));
      const copy = { ...source, id: newId(), path };
      return { ...c, tokens: [...c.tokens.slice(0, at + 1), copy, ...c.tokens.slice(at + 1)] };
    }),
  );

export const moveToken = (p: Project, tokenId: string, toIndex: number): Result =>
  commit(
    mapCollections(p, (c) =>
      c.tokens.some((t) => t.id === tokenId) ? { ...c, tokens: reorder(c.tokens, tokenId, toIndex) } : c,
    ),
  );

export const setValue = (p: Project, tokenId: string, modeId: string, value: Value): Result =>
  commit(editToken(p, tokenId, (t) => ({ ...t, values: { ...t.values, [modeId]: value } })));

const removeTokens = (p: Project, gone: (t: Token, c: Collection) => boolean): Result =>
  commit(detach(p, mapCollections(p, (c) => ({ ...c, tokens: c.tokens.filter((t) => !gone(t, c)) }))));

export const removeToken = (p: Project, tokenId: string): Result => removeTokens(p, (t) => t.id === tokenId);

export const renameGroup = (p: Project, collectionId: string, from: string, to: string): Result =>
  commit(
    editCollection(p, collectionId, (c) => ({
      ...c,
      tokens: c.tokens.map((t) =>
        t.path.startsWith(`${from}/`) ? { ...t, path: cleanPath(`${to}/${t.path.slice(from.length + 1)}`) } : t,
      ),
    })),
  );

export const removeGroup = (p: Project, collectionId: string, group: string): Result =>
  removeTokens(p, (t, c) => c.id === collectionId && t.path.startsWith(`${group}/`));
