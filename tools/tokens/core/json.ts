/**
 * Proyecto ↔ JSON en el formato estándar DTCG. Lo que el estándar no cubre
 * (modos, orden, ids y opacidad de las referencias) va en `$extensions.tokens`.
 *
 * El orden se guarda aparte porque JavaScript adelanta las claves numéricas
 * ("50" antes que "blanco") sin importar cómo se escribieron.
 */
import { parseColor } from "./color";
import { newId, type Collection, type CssOptions, type Mode, type Project, type Token, type Value } from "./model";
import { validate } from "./operations";
import { indexTokens } from "./resolve";

type Obj = Record<string, unknown>;

const VERSION = 1;

/** Objeto sin prototipo: admite nombres como "__proto__". */
const dict = (): Obj => Object.create(null) as Obj;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const get = (o: unknown, key: string): unknown => (isObj(o) && Object.hasOwn(o, key) ? o[key] : undefined);
const own = (o: unknown): unknown => get(get(o, "$extensions"), "tokens");
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const isAlpha = (v: unknown): v is number => typeof v === "number" && v >= 0 && v <= 1;

// ---------------------------------------------------------------- Guardar

export function toJson(p: Project): string {
  const index = indexTokens(p);

  const write = (v: Value): unknown => {
    if (v.kind === "ref") {
      const { token, collection } = index.get(v.tokenId)!;
      return `{${collection.name}.${token.path.replaceAll("/", ".")}}`;
    }
    const components = [1, 3, 5].map((i) => Math.round((parseInt(v.hex.slice(i, i + 2), 16) / 255) * 10000) / 10000);
    return { colorSpace: "srgb", components, alpha: v.alpha, hex: v.hex };
  };

  const root = dict();
  root.$extensions = { tokens: { version: VERSION, name: p.name, order: p.collections.map((c) => c.name), ...(p.source ? { source: p.source } : {}) } };

  for (const c of p.collections) {
    const group = dict();
    group.$extensions = {
      tokens: { id: c.id, modes: c.modes.map((m) => m.name), order: c.tokens.map((t) => t.id), ...(c.css ? { css: c.css } : {}) },
    };
    for (const t of c.tokens) {
      const parts = t.path.split("/");
      let parent = group;
      for (const part of parts.slice(0, -1)) parent = (parent[part] ??= dict()) as Obj;

      const extra: Obj = { id: t.id };
      if (c.modes.length > 1) {
        const modes = dict();
        for (const m of c.modes.slice(1)) modes[m.name] = write(t.values[m.id]!);
        extra.modes = modes;
      }
      const alpha = dict();
      for (const m of c.modes) {
        const v = t.values[m.id]!;
        if (v.kind === "ref" && v.alpha < 1) alpha[m.name] = v.alpha;
      }
      if (Object.keys(alpha).length) extra.alpha = alpha;

      parent[parts.at(-1)!] = {
        $type: "color",
        $value: write(t.values[c.modes[0]!.id]!),
        ...(t.description ? { $description: t.description } : {}),
        $extensions: { tokens: extra },
      };
    }
    root[c.name] = group;
  }
  return `${JSON.stringify(root, null, 2)}\n`;
}

// ------------------------------------------------------------------ Abrir

/** Error con un mensaje pensado para quien usa la herramienta. */
class ReadError extends Error {}

interface Raw {
  token: Token;
  collection: Collection;
  /** Nombre completo con puntos, como en las referencias. */
  dotted: string;
  node: Obj;
}

/** `ignored`: tokens que no son de color. No se muestran y se perderían al guardar. */
export type Opened = { ok: true; project: Project; ignored: number } | { ok: false; error: string };

export function fromJson(text: string): Opened {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "El archivo no es un JSON válido" };
  }
  try {
    const { project, ignored } = read(data);
    const error = validate(project);
    return error ? { ok: false, error } : { ok: true, project, ignored };
  } catch (e) {
    if (e instanceof ReadError) return { ok: false, error: e.message };
    throw e;
  }
}

function read(data: unknown): { project: Project; ignored: number } {
  if (!isObj(data)) throw new ReadError("El archivo no contiene un proyecto de tokens");
  const meta = own(data);
  const version = get(meta, "version");
  if (typeof version === "number" && version > VERSION)
    throw new ReadError(`El archivo usa la versión ${version} del formato y esta herramienta llega a la ${VERSION}`);

  let ignored = 0;
  const isColor = colorTest(data);
  const raws: Raw[] = [];
  const usedIds = new Set<string>();
  const claimId = (id: unknown): string => {
    const value = typeof id === "string" && id && !usedIds.has(id) ? id : newId();
    usedIds.add(value);
    return value;
  };

  const newCollection = (name: string, node?: Obj): Collection => {
    const names = strings(get(own(node), "modes"));
    const modes: Mode[] = (names.length ? names : ["Valor"]).map((n) => ({ id: newId(), name: n }));
    const css = readCss(get(own(node), "css"), name);
    return { id: claimId(get(own(node), "id")), name, modes, tokens: [], ...(css ? { css } : {}) };
  };

  const walk = (node: Obj, collection: Collection, path: string[], prefix: string[]) => {
    if (Object.hasOwn(node, "$value")) {
      const dotted = [...prefix, ...path].join(".");
      if (!isColor(dotted)) {
        ignored++;
        return;
      }
      const description = get(node, "$description");
      const token: Token = {
        id: claimId(get(own(node), "id")),
        path: path.join("/"),
        description: typeof description === "string" ? description : "",
        values: {},
      };
      collection.tokens.push(token);
      raws.push({ token, collection, dotted, node });
      return;
    }
    for (const [key, child] of Object.entries(node))
      if (!key.startsWith("$") && isObj(child)) walk(child, collection, [...path, key], prefix);
  };

  const collections: Collection[] = [];
  const loose = newCollection("Tokens"); // tokens sueltos en la raíz de un archivo ajeno
  for (const [key, child] of Object.entries(data)) {
    if (key.startsWith("$") || !isObj(child)) continue;
    if (Object.hasOwn(child, "$value")) {
      walk(child, loose, [key], []);
      continue;
    }
    const collection = newCollection(key, child);
    walk(child, collection, [], [key]);
    // Un grupo ajeno sin colores (medidas, sombras…) no es una colección.
    if (collection.tokens.length || own(child) !== undefined) collections.push(collection);
    sortBy(collection.tokens, strings(get(own(child), "order")), (t) => t.id);
  }
  sortBy(collections, strings(get(meta, "order")), (c) => c.name);
  if (loose.tokens.length) {
    for (let n = 2; collections.some((c) => c.name === loose.name); n++) loose.name = `Tokens ${n}`;
    collections.push(loose);
  }

  // Segunda pasada: los valores, cuando ya se conocen todos los tokens.
  const byName = new Map(raws.map((r) => [r.dotted, r.token.id]));
  for (const { token, collection, dotted, node } of raws) {
    const modes = byMode(get(own(node), "modes"), collection, dotted);
    const alphas = byMode(get(own(node), "alpha"), collection, dotted);
    const [first, ...rest] = collection.modes;
    const main = get(node, "$value");
    token.values[first!.id] = readValue(main, get(alphas, first!.name), dotted, byName);
    for (const m of rest)
      token.values[m.id] = readValue(get(modes, m.name) ?? main, get(alphas, m.name), dotted, byName);
  }

  const name = get(meta, "name");
  const source = readSource(get(meta, "source"));
  return {
    project: {
      name: typeof name === "string" && name.trim() ? name : "Sin nombre",
      collections,
      ...(source ? { source } : {}),
    },
    ignored,
  };
}

/**
 * Dice si un token es de color. Su `$type` puede estar en él, heredarse del
 * grupo o, si es una referencia sin tipo, ser el del token al que apunta.
 */
function colorTest(data: Obj): (dotted: string) => boolean {
  const known = new Map<string, { type: unknown; target?: string }>();
  const visit = (node: Obj, path: string[], inherited: unknown) => {
    const type = get(node, "$type") ?? inherited;
    if (Object.hasOwn(node, "$value")) known.set(path.join("."), { type, target: refTarget(get(node, "$value")) });
    else
      for (const [key, child] of Object.entries(node))
        if (!key.startsWith("$") && isObj(child)) visit(child, [...path, key], type);
  };
  visit(data, [], undefined);

  return (dotted) => {
    const seen = new Set<string>();
    let at = dotted;
    for (;;) {
      const { type, target } = known.get(at)!;
      if (type !== undefined) return type === "color";
      if (target === undefined) return false;
      if (seen.has(at)) return true; // un ciclo: se explica al comprobar el proyecto
      seen.add(at);
      if (!known.has(target)) throw new ReadError(`${at} apunta a ${target}, que no existe`);
      at = target;
    }
  };
}

/** Datos por modo de un token. Un modo mal escrito es un error: ignorarlo perdería su valor al guardar. */
function byMode(v: unknown, c: Collection, owner: string): Obj | undefined {
  if (v === undefined) return undefined;
  if (!isObj(v)) throw new ReadError(`Los modos de ${owner} no se pueden leer`);
  const unknown = Object.keys(v).find((name) => !c.modes.some((m) => m.name === name));
  if (unknown !== undefined) throw new ReadError(`${owner} usa el modo ${unknown}, que no existe en ${c.name}`);
  return v;
}

const refTarget = (v: unknown): string | undefined =>
  typeof v === "string" ? v.match(/^\{(.+)\}$/)?.[1] : undefined;

function readCss(v: unknown, owner: string): CssOptions | undefined {
  if (v === undefined) return undefined;
  const [attribute, classes] = [get(v, "attribute"), get(v, "classes")];
  if (typeof attribute !== "string" || typeof classes !== "string")
    throw new ReadError(`Las opciones de exportar de ${owner} no se pueden leer`);
  return { attribute, classes: classes as CssOptions["classes"] }; // los valores los comprueba `validate`
}

function readSource(v: unknown): Record<string, string[]> | undefined {
  if (v === undefined) return undefined;
  if (!isObj(v) || !Object.values(v).every((x) => Array.isArray(x) && strings(x).length === x.length))
    throw new ReadError("Los datos de Humanist del proyecto no se pueden leer. Vuelve a importar theme.css");
  return v as Record<string, string[]>;
}

function readAlpha(v: unknown, owner: string): number {
  if (v === undefined) return 1;
  if (!isAlpha(v)) throw new ReadError(`La opacidad de ${owner} debe ser un número de 0 a 1`);
  return v;
}

function readValue(v: unknown, alpha: unknown, owner: string, byName: Map<string, string>): Value {
  if (typeof v === "string") {
    const target = refTarget(v);
    if (target !== undefined) {
      const tokenId = byName.get(target);
      if (!tokenId) throw new ReadError(`${owner} apunta a ${target}, que no existe o no es un color`);
      return { kind: "ref", tokenId, alpha: readAlpha(alpha, owner) };
    }
    const color = parseColor(v);
    if (color) return { kind: "color", ...color };
  }
  if (isObj(v)) {
    const opacity = readAlpha(get(v, "alpha"), owner);
    const hex = get(v, "hex");
    const color = typeof hex === "string" ? parseColor(hex) : undefined;
    if (color) return { kind: "color", hex: color.hex, alpha: opacity };
    const parts = get(v, "components");
    if (get(v, "colorSpace") === "srgb" && Array.isArray(parts) && parts.length === 3 && parts.every(isAlpha)) {
      const digits = parts.map((n: number) => Math.round(n * 255).toString(16).padStart(2, "0"));
      return { kind: "color", hex: `#${digits.join("")}`, alpha: opacity };
    }
  }
  throw new ReadError(`El color de ${owner} no se puede leer. Usa un hex o el espacio de color srgb`);
}

/** Ordena según una lista de claves; lo que no está en ella queda al final. */
function sortBy<T>(list: T[], order: string[], key: (item: T) => string): void {
  const position = new Map(order.map((k, i) => [k, i]));
  const at = (item: T) => position.get(key(item)) ?? Infinity;
  list.sort((a, b) => (at(a) === at(b) ? 0 : at(a) - at(b)));
}
