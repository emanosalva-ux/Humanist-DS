import type { Collection, Token } from "../core/model";

export interface TokenGroup {
  /** "fondo", "texto/título" o "" para los tokens sin grupo. */
  group: string;
  tokens: Token[];
}

export const groupOf = (path: string): string => path.slice(0, Math.max(0, path.lastIndexOf("/")));
/** "1 token", "3 tokens". */
export const countTokens = (n: number): string => `${n} ${n === 1 ? "token" : "tokens"}`;
export const leafOf = (path: string): string => path.slice(path.lastIndexOf("/") + 1);

const plain = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function matches(t: Token, query: string): boolean {
  const q = plain(query.trim());
  if (!q) return true;
  const hexes = Object.values(t.values).map((v) => (v.kind === "color" ? v.hex : ""));
  return [t.path, ...hexes].some((text) => plain(text).includes(q));
}

/** Todos los grupos, también los que solo contienen otros. Cada uno va seguido de los que contiene. */
export function allGroups(c: Collection): string[] {
  const inside = new Map<string, Set<string>>();
  for (const t of c.tokens)
    for (let group = groupOf(t.path); group; group = groupOf(group))
      inside.set(groupOf(group), (inside.get(groupOf(group)) ?? new Set()).add(group));
  const list = (parent: string): string[] => [...(inside.get(parent) ?? [])].flatMap((g) => [g, ...list(g)]);
  return list("");
}

/** Tokens por grupo. Con `inside`, solo los de ese grupo y los que contiene. */
export function groupTokens(c: Collection, query: string, inside = ""): TokenGroup[] {
  const groups = new Map<string, Token[]>();
  for (const t of c.tokens) {
    if (!matches(t, query) || (inside && !t.path.startsWith(`${inside}/`))) continue;
    const group = groupOf(t.path);
    groups.set(group, [...(groups.get(group) ?? []), t]);
  }
  return [...groups].map(([group, tokens]) => ({ group, tokens }));
}
