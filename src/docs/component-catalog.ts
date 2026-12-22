/**
 * Datos de la página Catalog: un componente por archivo de stories cuyo título
 * empieza por `Components/` o `Text/`. Nombre, descripción y vista previa salen de las
 * stories del propio componente; no hay una lista aparte que mantener.
 */
import { docsHref } from "./storybook-id";

/** Lo que importa de un archivo CSF (`*.stories.tsx`). */
export interface CsfModule {
  default?: {
    title?: string;
    parameters?: { docs?: { description?: { component?: string } } };
  };
  [exportName: string]: unknown;
}

export interface CatalogItem {
  name: string;
  title: string;
  description: string;
  href: string;
  /** Story que se muestra en la tarjeta: `Catalog` si existe; si no, la primera. */
  previewExport?: string;
  module: CsfModule;
}

const SECTIONS = ["Text/", "Components/"];

export function catalogItems(modules: Record<string, CsfModule>): CatalogItem[] {
  const items: CatalogItem[] = [];
  for (const module of Object.values(modules)) {
    const title = module.default?.title;
    if (!title || !SECTIONS.some((s) => title.startsWith(s))) continue;
    const stories = Object.keys(module).filter((k) => k !== "default" && k !== "__namedExportsOrder");
    items.push({
      name: title.split("/").at(-1)!,
      title,
      description: module.default?.parameters?.docs?.description?.component?.trim() ?? "",
      href: docsHref(title),
      previewExport: stories.includes("Catalog") ? "Catalog" : stories[0],
      module,
    });
  }
  return items.sort((a, b) => a.name.localeCompare(b.name));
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
