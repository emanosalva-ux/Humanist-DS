/**
 * Catálogo de tokens para el servidor MCP: cada token con su clase, su uso y,
 * si es una medida, su valor en px. Sale de theme.css (vía parseTheme) y de
 * las descripciones de los JSON, que ya usa la documentación, así que no puede desviarse.
 *
 * Los colores no llevan valor: la clase se elige por su función, no por su tono. Quien no puede usar clases,
 * como una herramienta de diseño, lo pide aparte (`withValues`).
 */
import { COLOR_USAGE } from "../tokens/color-usage";
import { type Category, type ThemeModel, lengthToPx, resolveScale } from "../tokens/parse-theme";
import { CONTENT_SIZES } from "../tokens/sizing-usage";
import { TYPE_USAGE, TYPE_VARIANT_USAGE } from "../tokens/type-usage";
import typographyTokens from "../../tokens/semantic/typography.tokens.json";
import breakpointTokens from "../../tokens/semantic/breakpoint.tokens.json";
import zIndexTokens from "../../tokens/semantic/z-index.tokens.json";
import { descriptions } from "../tokens/descriptions";
import { resolveColor, toCss } from "../tokens/resolve-color";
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
  "sizing",
  "container",
  "breakpoint",
  "radius",
  "border-width",
  "shadow",
  "duration",
  "ease",
  "opacity",
  "z-index",
] as const;
export type Group = (typeof GROUPS)[number];

/** Página de la documentación (id de get_doc) con las reglas de cada grupo. */
export const GROUP_DOC: Record<Group, string> = {
  background: "foundations-colors",
  foreground: "foundations-colors",
  border: "foundations-colors",
  chart: "foundations-colors",
  effect: "foundations-colors",
  text: "foundations-typography",
  font: "foundations-typography",
  spacing: "foundations-spacing",
  sizing: "foundations-sizing",
  container: "foundations-sizing",
  breakpoint: "foundations-breakpoints",
  radius: "foundations-radius",
  "border-width": "foundations-border",
  shadow: "foundations-shadows",
  duration: "foundations-motion",
  ease: "foundations-motion",
  opacity: "foundations-opacity",
  "z-index": "foundations-layers",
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

  const trackingUsage = descriptions(typographyTokens.tracking);
  const fonts: CatalogEntry[] = [
    ...model.fonts.map((f) => ({ name: `font-${f.name}`, group: "font" as const, classes: [`font-${f.name}`] })),
    ...model.weights.map((w) => ({
      name: `font-weight-${w.name}`,
      group: "font" as const,
      classes: [`font-${w.name}`],
      value: w.value,
    })),
    ...model.tracking.map((t) => ({
      name: `tracking-${t.name}`,
      group: "font" as const,
      classes: [`tracking-${t.name}`],
      usage: trackingUsage[t.name],
      value: px(t.value),
    })),
  ];

  const spacing: CatalogEntry[] = model.spacing.map((s) => ({
    name: `spacing-${s.name}`,
    group: "spacing",
    classes: ["p", "m", "gap"].map((u) => `${u}-${s.name}`),
    value: px(s.value),
  }));

  const sizing: CatalogEntry[] = [...model.sizing, { name: "full", value: "100%" }].map((s) => ({
    name: `sizing-${s.name}`,
    group: "sizing",
    classes: ["w", "h", "size", "max-w"].map((u) => `${u}-${s.name}`),
    usage: s.name === "full" ? CONTENT_SIZES.full : undefined,
    value: px(s.value),
  }));

  const container: CatalogEntry[] = model.containers.map((c) => ({
    name: `container-${c.name}`,
    group: "container",
    classes: [`max-w-${c.name}`, `@${c.name}:`],
    usage: CONTENT_SIZES[c.name],
    value: px(c.value),
  }));

  const breakpointUsage = descriptions(breakpointTokens.breakpoint);
  const breakpoint: CatalogEntry[] = model.breakpoints.map((b) => ({
    name: `breakpoint-${b.name}`,
    group: "breakpoint",
    classes: [`${b.name}:`],
    usage: breakpointUsage[b.name],
    value: b.value,
  }));

  const borderWidth: CatalogEntry[] = model.borderWidths.map((b) => ({
    name: `border-width-${b.name}`,
    group: "border-width",
    classes: [b.name === "1" ? "border" : `border-${b.name}`],
    value: px(b.value),
  }));

  const duration: CatalogEntry[] = model.durations.map((d) => ({
    name: `duration-${d.name}`,
    group: "duration",
    classes: [`duration-${d.name}`],
    value: d.value,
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

  const zIndexUsage = descriptions(zIndexTokens["z-index"]);
  const zIndex: CatalogEntry[] = model.zIndex.map((z) => ({
    name: `z-index-${z.name}`,
    group: "z-index",
    classes: [`z-${z.name}`],
    usage: zIndexUsage[z.name],
    value: z.value,
  }));

  return [...colors, ...text, ...fonts, ...spacing, ...sizing, ...container, ...breakpoint, ...radius, ...borderWidth, ...shadow, ...duration, ...ease, ...opacity, ...zIndex];
}

/** Los tokens con todo su valor en CSS: los colores y las sombras en cada modo, y los estilos de texto con su interletrado. */
export function withValues(catalog: CatalogEntry[], model: ThemeModel): CatalogEntry[] {
  const colors = new Map(model.tokens.map((t) => [t.name, t]));
  const shadows = new Map(model.shadows.map((s) => [`shadow-${s.name}`, s.value]));
  const byMode = (value: (mode: "light" | "dark") => string) => `light: ${value("light")} · dark: ${value("dark")}`;
  return catalog.map((e) => {
    const color = colors.get(e.name);
    if (color) return { ...e, value: byMode((mode) => toCss(resolveColor(color[mode], mode, model))) };
    const shadow = shadows.get(e.name);
    if (shadow) {
      const css = (mode: "light" | "dark") =>
        resolveScale(shadow, model.scale).replace(/var\(--effect-[\w-]+\)/g, (v) => toCss(resolveColor(v, mode, model)));
      return { ...e, value: byMode(css) };
    }
    const spacing = e.group === "text" && lengthToPx(model.raw.theme[`--${e.name}--letter-spacing`] ?? "");
    if (spacing) return { ...e, value: `${e.value} · interletrado ${Number(spacing.toFixed(2))}px` };
    return e;
  });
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
