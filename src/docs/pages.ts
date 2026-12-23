/**
 * Las páginas de la documentación, en el orden de la barra lateral. De aquí salen
 * el orden de Storybook (main.ts), el «Siguiente» y el enlace a GitHub del footer
 * de cada página. Un test comprueba que la lista coincide con los .mdx.
 */
import { storyId } from "./storybook-id";

export interface Page {
  /** Título de `<Meta>`: `Foundations/Colors`. */
  title: string;
  /** Ruta desde la raíz del repositorio. */
  file: string;
}

export const REPO_URL = "https://github.com/emanosalva-ux/Humanist-DS";

const page = (title: string, file: string): Page => ({ title, file: `src/stories/${file}` });

export const PAGES: Page[] = [
  page("Welcome", "Welcome.mdx"),
  page("Getting started", "GettingStarted.mdx"),
  page("Catalog", "Catalog.mdx"),
  page("AI agents", "AIAgents.mdx"),
  page("Contributing", "Contributing.mdx"),
  page("Changelog", "Changelog.mdx"),
  page("Foundations/Colors", "foundations/Colors.mdx"),
  page("Foundations/Charts", "foundations/Charts.mdx"),
  page("Foundations/Typography", "foundations/Typography.mdx"),
  page("Foundations/Spacing", "foundations/Spacing.mdx"),
  page("Foundations/Sizing", "foundations/Sizing.mdx"),
  page("Foundations/Border", "foundations/Border.mdx"),
  page("Foundations/Radius", "foundations/Radius.mdx"),
  page("Foundations/Shadows", "foundations/Shadows.mdx"),
  page("Foundations/Motion", "foundations/Motion.mdx"),
  page("Foundations/Opacity", "foundations/Opacity.mdx"),
  page("Foundations/Iconography", "foundations/Iconography.mdx"),
  page("Foundations/Accessibility", "foundations/Accessibility.mdx"),
  page("Guides/UX writing", "guides/UXWriting.mdx"),
  page("Guides/Terminology", "guides/Terminology.mdx"),
  page("Guides/Recurring copy", "guides/RecurringCopy.mdx"),
  page("Guides/Hotkeys", "guides/Hotkeys.mdx"),
  page("Guides/Skeleton loading", "guides/SkeletonLoading.mdx"),
  page("Reference/Glossary", "reference/Glossary.mdx"),
  page("Reference/Equivalences", "reference/Equivalences.mdx"),
];

/** Grupos de componentes: sus páginas viven junto a cada componente, no en PAGES. Van antes de Reference. */
const COMPONENT_GROUPS = ["Text", "Components"];

/**
 * Orden para `storySorts` de Storybook: las páginas sueltas y cada grupo seguido de
 * sus hijas, con los grupos de componentes antes de Reference. `extra` añade al final de un grupo lo que no es una página (stories).
 */
export function sidebarOrder(extra: Record<string, string[]> = {}): (string | string[])[] {
  const order: (string | string[])[] = [];
  for (const { title } of PAGES) {
    const [group, name] = title.includes("/") ? title.split("/") : [undefined, title];
    if (!group) {
      order.push(name!);
      continue;
    }
    if (order.at(-2) !== group) {
      if (group === "Reference") order.push(...COMPONENT_GROUPS);
      order.push(group, []);
    }
    (order.at(-1) as string[]).push(name!);
  }
  for (const [group, names] of Object.entries(extra)) {
    const i = order.indexOf(group);
    if (i >= 0) (order[i + 1] as string[]).push(...names);
  }
  return order;
}

export const findPage = (title: string) => PAGES.find((p) => p.title === title);

/** La página de un id de Storybook (`foundations-colors--docs` o `foundations-colors`). */
export const pageById = (id: string) => PAGES.find((p) => storyId(p.title) === id.replace(/--docs$/, ""));

/** La página que sigue en la barra lateral; la última no tiene. */
export function nextPage(title: string): Page | undefined {
  const i = PAGES.findIndex((p) => p.title === title);
  return i >= 0 ? PAGES[i + 1] : undefined;
}

/** El nombre que se muestra: la última parte del título (`Colors`). */
export const pageName = (title: string) => title.split("/").at(-1)!;
