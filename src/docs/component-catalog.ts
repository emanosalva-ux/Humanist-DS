/**
 * Datos de la página Catalog: un componente por archivo de stories cuyo título
 * empieza por `Components/`. Nombre, descripción y vista previa salen de las
 * stories del propio componente; no hay una lista aparte que mantener.
 */
import { docsHref } from "./storybook-id";

/** Lo que importa del `meta` de un archivo de stories. */
export interface CsfMeta {
  title?: string;
  parameters?: { docs?: { description?: { component?: string } } };
}

/** Un archivo de stories (`*.stories.tsx`): cada exportación es una story, con sus datos y su `meta`. */
export type CsfModule = Record<string, { input: object; meta: { input: CsfMeta } }>;

export interface CatalogItem {
  name: string;
  /** La carpeta dentro de Components: `Form fields`. */
  group: string;
  title: string;
  description: string;
  href: string;
  /** Story que se muestra en la tarjeta: `Catalog` si existe; si no, la primera. */
  previewExport?: string;
  module: CsfModule;
}

const SECTION = "Components/";

export function catalogItems(modules: Record<string, CsfModule>): CatalogItem[] {
  const items: CatalogItem[] = [];
  for (const module of Object.values(modules)) {
    const meta = Object.values(module)[0]?.meta.input;
    const title = meta?.title;
    if (!title || !title.startsWith(SECTION)) continue;
    const stories = Object.keys(module);
    items.push({
      name: title.split("/").at(-1)!,
      group: title.split("/").slice(1, -1).join(" / "),
      title,
      description: meta.parameters?.docs?.description?.component?.trim() ?? "",
      href: docsHref(title),
      previewExport: stories.includes("Catalog") ? "Catalog" : stories[0],
      module,
    });
  }
  return items.sort((a, b) => a.name.localeCompare(b.name));
}

/** Los componentes de cada grupo, con los grupos en orden alfabético, como en la barra lateral. */
export function groupCatalog<T extends Pick<CatalogItem, "group">>(items: T[]): [group: string, items: T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
  return [...groups].sort(([a], [b]) => a.localeCompare(b));
}

/** Sin mayúsculas ni tildes: «diálogo» encuentra «Dialogo» y al revés. */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Filtra por nombre y descripción. Todas las palabras de la búsqueda deben aparecer. */
export function searchCatalog<T extends Pick<CatalogItem, "name" | "description">>(items: T[], query: string): T[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return items;
  return items.filter((item) => {
    const haystack = fold(`${item.name} ${item.description}`);
    return words.every((w) => haystack.includes(w));
  });
}
