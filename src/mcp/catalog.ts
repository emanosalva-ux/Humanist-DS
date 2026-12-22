/**
 * Catálogo de tokens para el servidor MCP: cada token con su clase, su uso y,
 * si es una medida, su valor en px. Sale de theme.css (vía parseTheme) y de
 * los mapas de uso que ya usa la documentación, así que no puede desviarse.
 *
 * Los colores no llevan valor: la clase se elige por su función, no por su tono.
 */
import { COLOR_USAGE } from "../tokens/color-usage";
import { LAYOUT_USAGE } from "../tokens/layout-usage";
import { type Category, type ThemeModel, lengthToPx, resolveScale } from "../tokens/parse-theme";
import { spacingSteps } from "../tokens/scales";
import { TYPE_USAGE, TYPE_VARIANT_USAGE } from "../tokens/type-usage";
import { TYPE_VARIANTS } from "../tokens/type-variants";

export interface CatalogEntry {
  /** Nombre del token: `background-surface`, `text-h1`, `spacing-4`. */
  name: string;
  group: Group;
  /** Clases que lo aplican, la recomendada primero. */
  classes: string[];
  usage?: string;
  /** Medida resuelta: `16px`, `24px / 32px · bold`. */
  value?: string;
}

export const GROUPS = [
  "background",
  "foreground",
  "border",
  "chart",
  "effect",
  "text",
  "font",
  "spacing",
  "radius",
  "shadow",
  "widths",
  "ease",
  "opacity",
] as const;
export type Group = (typeof GROUPS)[number];

/** Página de la documentación (id de get_doc) con las reglas de cada grupo. */
export const GROUP_DOC: Record<Group, string> = {
  background: "foundations-colors",
  foreground: "foundations-colors",
  border: "foundations-colors",
  chart: "foundations-charts",
  effect: "foundations-colors",
  text: "foundations-typography",
  font: "foundations-typography",
  spacing: "foundations-spacing",
  radius: "foundations-radius",
  shadow: "foundations-shadows",
  widths: "foundations-widths",
  ease: "foundations-motion",
  opacity: "foundations-opacity",
};

export function buildCatalog(model: ThemeModel): CatalogEntry[] {
  const px = (value: string | undefined) => {
    if (!value) return undefined;
    const resolved = resolveScale(value, model.scale);
    const n = lengthToPx(resolved);
    return n === undefined ? resolved : `${Number(n.toFixed(2))}px`;
  };
  const weightName = (value: string | undefined) => value?.match(/--font-weight-([\w-]+)/)?.[1] ?? value;

  const colors: CatalogEntry[] = model.tokens.map((t) => ({
    name: t.name,
    group: t.category satisfies Category,
    classes: t.classes,
    usage: COLOR_USAGE[t.name],
  }));

  const text: CatalogEntry[] = model.text.map((t) => {
    const parts = [px(t.size), px(t.lineHeight)].filter(Boolean).join(" / ");
    const weight = weightName(t.weight);
    const variants = TYPE_VARIANTS[t.name];
    const variantNote = variants
      ? ` Pesos permitidos: ${variants
          .map((v) => {
            const own = TYPE_VARIANT_USAGE[`${t.name}/${v.weight}`];
            return own ? `font-${v.weight} (${own})` : `font-${v.weight}`;
          })
          .join(", ")}.`
      : "";
    return {
      name: `text-${t.name}`,
      group: "text",
      classes: [`text-${t.name}`],
      usage: TYPE_USAGE[t.name] ? `${TYPE_USAGE[t.name]}.${variantNote}` : variantNote.trim() || undefined,
      value: weight ? `${parts} · ${weight}` : parts,
    };
  });

  const fonts: CatalogEntry[] = [
    ...model.fonts.map((f) => ({ name: `font-${f.name}`, group: "font" as const, classes: [`font-${f.name}`] })),
    ...model.weights.map((w) => ({
      name: `font-weight-${w.name}`,
      group: "font" as const,
      classes: [`font-${w.name}`],
      value: w.value,
    })),
  ];

  const spacing: CatalogEntry[] = spacingSteps().map((s) => ({
    name: `spacing-${s.cls}`,
    group: "spacing",
    classes: ["p", "m", "gap", "w", "h", "size"].map((u) => `${u}-${s.cls}`),
    value: `${s.px}px`,
  }));

  const radius: CatalogEntry[] = model.radii.map((r) => ({
    name: `radius-${r.name}`,
    group: "radius",
    classes: [`rounded-${r.name}`],
    value: px(r.value),
  }));

  const shadow: CatalogEntry[] = model.shadows.map((s) => ({
    name: `shadow-${s.name}`,
    group: "shadow",
    classes: [`shadow-${s.name}`],
  }));

  const widths: CatalogEntry[] = model.containers.map((c) => {
    if (c.name === "overlay-max-height") {
      return { name: c.name, group: "widths", classes: ["max-h-overlay"], usage: LAYOUT_USAGE[c.name], value: px(c.value) };
    }
    const classes = c.name.startsWith("content-") ? [`max-w-${c.name}`] : [`w-${c.name}`, `max-w-${c.name}`];
    return { name: `container-${c.name}`, group: "widths", classes, usage: LAYOUT_USAGE[c.name], value: px(c.value) };
  });

  const ease: CatalogEntry[] = model.ease.map((e) => ({
    name: `ease-${e.name}`,
    group: "ease",
    classes: [`ease-${e.name}`],
    value: e.value,
  }));

  const opacity: CatalogEntry[] = model.opacity.map((o) => ({
    name: `opacity-${o.name}`,
    group: "opacity",
    classes: [`opacity-${o.name}`],
    value: model.alpha[o.value.match(/--alpha-(\d+)/)?.[1] ?? ""] ?? o.value,
  }));

  return [...colors, ...text, ...fonts, ...spacing, ...radius, ...shadow, ...widths, ...ease, ...opacity];
}

/** Filtra por grupo y por texto (en nombre, clases y uso, sin distinguir mayúsculas). */
export function filterCatalog(catalog: CatalogEntry[], group?: string, query?: string): CatalogEntry[] {
  const q = query?.trim().toLowerCase();
  return catalog.filter(
    (e) =>
      (!group || e.group === group) &&
      (!q || [e.name, e.usage ?? "", ...e.classes].some((s) => s.toLowerCase().includes(q))),
  );
}

/** Una línea por token: clases, valor y uso. */
export function formatEntry(e: CatalogEntry): string {
  const classes = e.classes.length ? e.classes.map((c) => `\`${c}\``).join(", ") : `\`${e.name}\` (sin clase)`;
  const value = e.value ? ` · ${e.value}` : "";
  const usage = e.usage ? ` · ${e.usage}` : "";
  return `- ${classes}${value}${usage}`;
}
