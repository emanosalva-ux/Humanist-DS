/**
 * Id de una página de Storybook a partir de su título, igual que Storybook:
 * minúsculas y todo lo que no es letra o número, a guion.
 * `Foundations/Colors` → `foundations-colors`.
 */
export const storyId = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Enlace a la página Docs de un título: `?path=/docs/foundations-colors--docs`. */
export const docsHref = (title: string) => `?path=/docs/${storyId(title)}--docs`;
