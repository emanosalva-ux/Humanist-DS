import type { Rgba } from "./color";
import type { Collection, Mode, Project, Token, Value } from "./model";
import { slug } from "./names";

type Index = Map<string, { token: Token; collection: Collection }>;

export function indexTokens(p: Project): Index {
  return new Map(p.collections.flatMap((collection) => collection.tokens.map((token) => [token.id, { token, collection }])));
}

/** El modo con ese nombre en la colección, sin distinguir mayúsculas ni tildes. */
export const matchingMode = (c: Collection, name: string): Mode | undefined =>
  c.modes.find((m) => m.name === name) ?? c.modes.find((m) => slug(m.name) === slug(name));

/** El modo que se usa al llegar a una colección: el del mismo nombre o, si no existe, el primero. */
export const modeFor = (c: Collection, name: string): Mode => matchingMode(c, name) ?? c.modes[0]!;

/** Sigue las referencias. En cada salto se busca el nombre del modo original. */
function follow(index: Index, value: Value, modeName: string, seen: Set<string>): Rgba | "cycle" | "missing" {
  let alpha = 1;
  let v = value;
  for (;;) {
    alpha *= v.alpha;
    if (v.kind === "color") return { hex: v.hex, alpha: Math.round(alpha * 10000) / 10000 };
    if (seen.has(v.tokenId)) return "cycle";
    seen.add(v.tokenId);
    const target = index.get(v.tokenId);
    if (!target) return "missing";
    v = target.token.values[modeFor(target.collection, modeName).id]!;
  }
}

/** Color final de un valor en un modo. */
export function resolveValue(p: Project, v: Value, modeName: string, index: Index = indexTokens(p)): Rgba {
  const result = follow(index, v, modeName, new Set());
  if (result === "cycle") throw new Error("Referencia circular");
  if (result === "missing") throw new Error("Referencia a un token que no existe");
  return result;
}

/** Tokens que apuntan directamente a otro, con el modo en que lo hacen. */
export function findUsages(p: Project, tokenId: string): Array<{ token: Token; collection: Collection; mode: Mode }> {
  return p.collections.flatMap((collection) =>
    collection.tokens.flatMap((token) =>
      collection.modes
        .filter((mode) => {
          const v = token.values[mode.id];
          return v?.kind === "ref" && v.tokenId === tokenId;
        })
        .map((mode) => ({ token, collection, mode })),
    ),
  );
}

/** Primer token que acaba apuntándose a sí mismo en algún modo. */
export function findCycle(p: Project): Token | undefined {
  const index = indexTokens(p);
  for (const { token, collection } of index.values())
    for (const mode of collection.modes)
      if (follow(index, token.values[mode.id]!, mode.name, new Set([token.id])) === "cycle") return token;
  return undefined;
}
