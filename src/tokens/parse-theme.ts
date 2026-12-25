/**
 * Lee src/styles/theme.css y lo convierte en un modelo de tokens.
 *
 * TS puro, sin DOM: lo usan las páginas de Foundations (vía `?raw`) y los
 * tests (vía fs). Así la documentación y las pruebas salen de la misma
 * fuente y no pueden desactualizarse respecto a theme.css.
 */

export type Mode = "light" | "dark";

export interface Decl {
  name: string;
  value: string;
}

export interface Rule {
  prelude: string;
  body: string;
}

export interface SemanticToken {
  /** Nombre sin los guiones iniciales: "background-surface". */
  name: string;
  /** Variable CSS: "--background-surface". */
  cssVar: string;
  category: Category;
  group: string;
  light: string;
  dark: string;
  /** Clases de Tailwind que usan este token. */
  classes: string[];
}

export type Category = "background" | "foreground" | "border" | "chart" | "effect";

export interface TextStyle {
  name: string;
  size: string;
  lineHeight?: string;
  letterSpacing?: string;
  weight?: string;
}

export interface ThemeModel {
  palette: Record<string, string>;
  /** Escala primitiva: `16` → `1rem`, `full` → `9999px`. */
  scale: Record<string, string>;
  /** Opacidad primitiva: `35` → `35%`. */
  alpha: Record<string, string>;
  /** Espaciado semántico (`--spacing-N`): `4` → `var(--scale-16)`. */
  spacing: Array<{ name: string; value: string }>;
  tokens: SemanticToken[];
  text: TextStyle[];
  weights: Array<{ name: string; value: string }>;
  /** Interletrado que se pone aparte del estilo de texto (`tracking-wide`). */
  tracking: Array<{ name: string; value: string }>;
  radii: Array<{ name: string; value: string }>;
  shadows: Array<{ name: string; value: string }>;
  ease: Array<{ name: string; value: string }>;
  opacity: Array<{ name: string; value: string }>;
  /** Orden de las capas (`z-overlay`), de abajo arriba. */
  zIndex: Array<{ name: string; value: string }>;
  /** Ancho y alto (`w-208`, `h-10`…), sin `full`, que ya es de Tailwind. */
  sizing: Array<{ name: string; value: string }>;
  borderWidths: Array<{ name: string; value: string }>;
  /** Ancho máximo del contenido (`max-w-sm`) y variante de contenedor (`@sm:`). */
  containers: Array<{ name: string; value: string }>;
  /** Ancho mínimo de pantalla de cada variante (`md:`). */
  breakpoints: Array<{ name: string; value: string }>;
  durations: Array<{ name: string; value: string }>;
  fonts: Array<{ name: string; value: string }>;
  /** Todas las variables de @theme, por si hacen falta. */
  raw: { theme: Record<string, string>; inline: Record<string, string> };
}

/** Estados del sistema y colores de categoría: primera palabra del rol (`success-subtle`, `green`). */
export const STATUS = ["success", "warning", "error", "info"] as const;
export const COLORS = ["green", "orange", "gray", "red", "purple", "blue", "yellow"] as const;
const INTERACTION = ["destructive", "link", "disabled"];

const CATEGORIES: Category[] = ["background", "foreground", "border", "chart", "effect"];

export function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Divide el CSS en reglas de primer nivel (`prelude { body }`). Ignora `@x …;`. */
export function parseRules(css: string): Rule[] {
  const rules: Rule[] = [];
  let i = 0;
  let start = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === ";") {
      start = i + 1;
    } else if (ch === "{") {
      let depth = 1;
      let j = i + 1;
      while (j < css.length && depth > 0) {
        if (css[j] === "{") depth++;
        else if (css[j] === "}") depth--;
        j++;
      }
      rules.push({ prelude: css.slice(start, i).trim().replace(/\s+/g, " "), body: css.slice(i + 1, j - 1) });
      i = j;
      start = j;
      continue;
    }
    i++;
  }
  return rules;
}

/** Declaraciones `--nombre: valor;` de un cuerpo plano (sin reglas anidadas). */
export function parseDecls(body: string): Decl[] {
  const out: Decl[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of body) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === ";" && depth === 0) {
      push(cur);
      cur = "";
    } else cur += ch;
  }
  push(cur);
  return out;

  function push(chunk: string) {
    const idx = chunk.indexOf(":");
    if (idx < 0) return;
    const name = chunk.slice(0, idx).trim();
    if (!name.startsWith("--")) return;
    out.push({ name, value: chunk.slice(idx + 1).trim().replace(/\s+/g, " ") });
  }
}

const toRecord = (decls: Decl[]) => Object.fromEntries(decls.map((d) => [d.name, d.value]));

function categoryOf(name: string): Category | undefined {
  const first = name.split("-")[0];
  return CATEGORIES.find((c) => c === first);
}

/** Subgrupo para la documentación (se deriva del nombre, no de los comentarios). */
export function groupOf(name: string, category: Category): string {
  const parts = name.split("-");
  const second = parts[1] ?? "";
  if (category === "chart") return second; // scale, green, orange…
  if (category === "effect") return second === "focus" ? "focus" : "shadow";
  if (category === "foreground" && second === "on") return "on-color";
  if (second === "brand") return category === "background" ? "brand" : category === "border" ? "interaction" : "base";
  if (name === "background-disabled") return "base";
  if (name === "border-default-hover" || name === "foreground-caption-selected") return "interaction";
  if (INTERACTION.includes(second) || /^background-(primary|secondary)-/.test(name)) return "interaction";
  if ((STATUS as readonly string[]).includes(second)) return "status";
  if ((COLORS as readonly string[]).includes(second)) return "color";
  return "base";
}

/**
 * Secciones de Foundations/Colors: juntan el fondo, el texto y el borde que se usan
 * en el mismo sitio. Un test comprueba que la página las muestra todas.
 */
export const COLOR_USES = ["surface", "text", "border", "interaction", "focus"] as const;
export type ColorUse = (typeof COLOR_USES)[number];

/** Sección en la que se muestra un token. No tienen: las sombras (no se aplican como color), los estados y las categorías. Los de `chart` van en su propia sección, Charts. */
export function colorUseOf({ name, category, group }: Pick<SemanticToken, "name" | "category" | "group">): ColorUse | undefined {
  if (category === "chart") return undefined;
  if (category === "effect") return group === "focus" ? "focus" : undefined;
  if (name === "border-brand") return "border";
  if (group === "interaction" || name.startsWith("background-brand-") || /^(background|foreground-on)-disabled$/.test(name)) return "interaction";
  const on = group === "on-color" ? name.replace("foreground-on-", "") : undefined;
  if (group === "status" || group === "color" || [...STATUS, ...COLORS].some((c) => c === on)) return undefined;
  return category === "background" ? "surface" : category === "foreground" ? "text" : "border";
}

const NAMESPACES: Record<string, (n: string) => string[]> = {
  "background-color": (n) => [`bg-${n}`],
  "text-color": (n) => [`text-${n}`],
  "border-color": (n) => [`border-${n}`, `divide-${n}`],
  "outline-color": (n) => [`outline-${n}`],
  color: (n) => [`bg-${n}`, `text-${n}`, `fill-${n}`, `stroke-${n}`],
};

export function parseTheme(source: string): ThemeModel {
  const css = stripComments(source);
  const top = parseRules(css);

  const norm = (s: string) => s.replace(/\s+/g, "");
  const palette: Record<string, string> = {};
  const scale: Record<string, string> = {};
  const alpha: Record<string, string> = {};
  const light: Record<string, string> = {};
  let dark: Record<string, string> = {};
  let theme: Record<string, string> = {};
  let inline: Record<string, string> = {};

  for (const rule of top) {
    const p = norm(rule.prelude);
    if (p === ":root") {
      for (const d of parseDecls(rule.body)) {
        if (d.name.startsWith("--palette-")) palette[d.name.slice("--palette-".length)] = d.value;
        else if (d.name.startsWith("--scale-")) scale[d.name.slice("--scale-".length)] = d.value;
        else if (d.name.startsWith("--alpha-")) alpha[d.name.slice("--alpha-".length)] = d.value;
        else light[d.name] = d.value;
      }
    } else if (p === ':root[data-theme="dark"]') dark = toRecord(parseDecls(rule.body));
    else if (p === "@theme") theme = { ...theme, ...toRecord(parseDecls(rule.body)) };
    else if (p === "@themeinline") inline = { ...inline, ...toRecord(parseDecls(rule.body)) };
  }

  // Clases por token: @theme inline conecta `--background-color-x` con `--background-x`.
  const classesByTarget = new Map<string, string[]>();
  for (const [name, value] of Object.entries(inline)) {
    const m = name.match(/^--(background-color|text-color|border-color|outline-color|color)-(.+)$/);
    const target = value.match(/^var\(--([a-z0-9-]+)\)$/)?.[1];
    if (!m || !target) continue;
    const classes = NAMESPACES[m[1]!]!(m[2]!);
    classesByTarget.set(target, [...(classesByTarget.get(target) ?? []), ...classes]);
  }

  const tokens: SemanticToken[] = [];
  for (const [cssVar, lightValue] of Object.entries(light)) {
    const name = cssVar.slice(2);
    const category = categoryOf(name);
    if (!category) continue;
    tokens.push({
      name,
      cssVar,
      category,
      group: groupOf(name, category),
      light: lightValue,
      dark: dark[cssVar] ?? "",
      classes: classesByTarget.get(name) ?? [],
    });
  }

  const pick = (prefix: string, source: Record<string, string>) =>
    Object.entries(source)
      .filter(([n]) => n.startsWith(prefix) && !n.slice(prefix.length).includes("--") && !n.includes("*"))
      .map(([n, value]) => ({ name: n.slice(prefix.length), value }));

  // Estilos de texto: --text-<n> con sus sub-variables.
  const text: TextStyle[] = pick("--text-", theme).map(({ name, value }) => ({
    name,
    size: value,
    lineHeight: theme[`--text-${name}--line-height`],
    letterSpacing: theme[`--text-${name}--letter-spacing`],
    weight: theme[`--text-${name}--font-weight`],
  }));

  const weights = pick("--font-weight-", theme).map(({ name, value }) => ({
    name,
    value,
  }));

  const shadows = Object.entries(inline)
    .filter(([n]) => n.startsWith("--shadow-") && !n.includes("*"))
    .map(([n, value]) => ({ name: n.slice("--shadow-".length), value }));

  return {
    palette,
    scale,
    alpha,
    spacing: pick("--spacing-", theme),
    tokens,
    text,
    weights,
    tracking: pick("--tracking-", theme),
    radii: pick("--radius-", theme),
    shadows,
    ease: pick("--ease-", theme),
    opacity: pick("--opacity-", theme),
    zIndex: pick("--z-index-", theme),
    // Las ocho propiedades de tamaño llevan los mismos pasos: basta leer una.
    sizing: pick("--width-", inline),
    borderWidths: pick("--border-width-", theme),
    containers: pick("--container-", theme),
    breakpoints: pick("--breakpoint-", theme),
    durations: pick("--transition-duration-", theme),
    fonts: pick("--font-", theme).filter((f) => !f.name.startsWith("weight-")),
    raw: { theme, inline },
  };
}

/** `1rem` → 16, `2px` → 2. Otro formato → undefined. */
export function lengthToPx(value: string): number | undefined {
  const m = value.trim().match(/^(-?[\d.]+)(rem|px)$/);
  if (!m) return undefined;
  return m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1]);
}

/**
 * Sustituye `var(--scale-N)` por su valor en px, también dentro de un
 * `calc(… * -1)`. Sirve para mostrar el valor real de un token que referencia
 * la escala: `var(--scale-16)` → `16px`.
 */
export function resolveScale(value: string, scale: Record<string, string>): string {
  const px = (n: string) => {
    const v = scale[n];
    const num = v === undefined ? undefined : lengthToPx(v);
    return num === undefined ? `var(--scale-${n})` : `${Number(num.toFixed(2))}px`;
  };
  return value
    .replace(/calc\(var\(--scale-([\w]+)\) \* -1\)/g, (_, n: string) => `-${px(n)}`)
    .replace(/var\(--scale-([\w]+)\)/g, (_, n: string) => px(n));
}

/** Paso de la escala al que apunta un valor (`var(--scale-16)` → "16"), si es solo eso. */
export function scaleStep(value: string): string | undefined {
  return value.trim().match(/^var\(--scale-([\w]+)\)$/)?.[1];
}
