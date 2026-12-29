/**
 * Las páginas de la documentación, en el orden de la barra lateral. De aquí salen
 * el orden de Storybook (main.ts), el «Siguiente» y el enlace a GitHub del footer
 * de cada página. Un test comprueba que las listas coinciden con los .mdx.
 */
import { storyId } from "./storybook-id";

export interface Page {
  /** Título de `<Meta>`: `Foundations/Colors`. */
  title: string;
  /** Ruta desde la raíz del repositorio. */
  file: string;
}

const page = (title: string, file: string): Page => ({ title, file: `src/stories/${file}` });

export const PAGES: Page[] = [
  page("Welcome", "Welcome.mdx"),
  page("Getting started", "GettingStarted.mdx"),
  page("Catalog", "Catalog.mdx"),
  page("AI agents", "AIAgents.mdx"),
  page("Contributing", "Contributing.mdx"),
  page("Changelog", "Changelog.mdx"),
  page("Foundations/Introduction", "foundations/Introduction.mdx"),
  page("Foundations/Accessibility", "foundations/Accessibility.mdx"),
  page("Foundations/Colors", "foundations/Colors.mdx"),
  page("Foundations/Typography", "foundations/Typography.mdx"),
  page("Foundations/Scale/Spacing", "foundations/Spacing.mdx"),
  page("Foundations/Scale/Sizing", "foundations/Sizing.mdx"),
  page("Foundations/Scale/Breakpoints", "foundations/Breakpoints.mdx"),
  page("Foundations/Border/Width", "foundations/Width.mdx"),
  page("Foundations/Border/Radius", "foundations/Radius.mdx"),
  page("Foundations/Effects/Shadows", "foundations/Shadows.mdx"),
  page("Foundations/Effects/Layers", "foundations/Layers.mdx"),
  page("Foundations/Effects/Motion", "foundations/Motion.mdx"),
  page("Foundations/Effects/Opacity", "foundations/Opacity.mdx"),
  page("Foundations/Copy", "foundations/Copy.mdx"),
  page("Guides/Introduction", "guides/Introduction.mdx"),
  page("Guides/UX writing", "guides/UXWriting.mdx"),
  page("Guides/Terminology", "guides/Terminology.mdx"),
  page("Guides/Hotkeys", "guides/Hotkeys.mdx"),
  page("Components/Introduction", "components/Introduction.mdx"),
  page("Patterns/Introduction", "patterns/Introduction.mdx"),
  page("Patterns/Skeleton loading", "patterns/SkeletonLoading.mdx"),
];

const component = (group: string, name: string): Page => ({ title: `Components/${group}/${name}`, file: `src/components/${name}/${name}.mdx` });

/** Las páginas de los componentes, que viven junto a cada uno, por grupos según para qué sirven. Los grupos y sus componentes van en orden alfabético. */
export const COMPONENT_PAGES: Page[] = [
  component("Actions and navigation", "Button"),
  component("Actions and navigation", "ContextualMenu"),
  component("Actions and navigation", "IconButton"),
  component("Actions and navigation", "Link"),
  component("Actions and navigation", "SegmentedButton"),
  component("Actions and navigation", "Tabs"),
  component("Form fields", "Checkbox"),
  component("Form fields", "CheckboxGroup"),
  component("Form fields", "InputField"),
  component("Form fields", "InputFieldOptions"),
  component("Form fields", "InputOtp"),
  component("Form fields", "RadioButtonGroup"),
  component("Form fields", "Switch"),
  component("Form fields", "TextArea"),
  component("Layout and structure", "Divider"),
  component("People", "Avatar"),
  component("People", "AvatarGroup"),
  component("Status and feedback", "Badge"),
  component("Status and feedback", "BadgeFilter"),
  component("Status and feedback", "Tooltip"),
  component("Text and icons", "Heading"),
  component("Text and icons", "Icon"),
  component("Text and icons", "Text"),
  component("Text and icons", "TextMono"),
];

const isPattern = (p: Page) => p.title.startsWith("Patterns/");

/** Todas, en el orden de la barra lateral: los componentes van antes de Patterns. */
const ALL = [...PAGES.filter((p) => !isPattern(p)), ...COMPONENT_PAGES, ...PAGES.filter(isPattern)];

/** Una lista detrás de un nombre es el orden de lo que hay dentro. */
type SidebarOrder = (string | SidebarOrder)[];

/** Orden para `storySorts` de Storybook: las páginas sueltas y cada grupo seguido de sus hijas. */
export function sidebarOrder(): SidebarOrder {
  const order: SidebarOrder = [];
  for (const { title } of ALL) {
    const groups = title.split("/");
    const name = groups.pop()!;
    let level = order;
    for (const group of groups) {
      if (level.at(-2) !== group) level.push(group, []);
      level = level.at(-1) as SidebarOrder;
    }
    level.push(name);
  }
  return order;
}

export const findPage = (title: string) => ALL.find((p) => p.title === title);

/** La página de un id de Storybook (`foundations-colors--docs` o `foundations-colors`). */
export const pageById = (id: string) => ALL.find((p) => storyId(p.title) === id.replace(/--docs$/, ""));

/** El nombre que se muestra: la última parte del título (`Colors`). La introducción de una sección lleva el de la sección. */
export const pageName = (title: string) => title.replace(/\/Introduction$/, "").split("/").at(-1)!;

/** La carpeta principal (`Foundations`). No la tienen las páginas sueltas ni las introducciones, que ya llevan su nombre en el título. */
export const pageSection = (title: string) => (/^[^/]+$|\/Introduction$/.test(title) ? undefined : title.split("/")[0]);
