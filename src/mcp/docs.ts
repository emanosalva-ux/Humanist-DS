/**
 * Las páginas de la documentación (src/stories/**\/*.mdx) como Markdown legible
 * por un agente: sin imports ni JSX. Incluye las de los componentes, que están junto a cada uno. Las tablas que Storybook genera desde
 * theme.css se cambian por una nota que dice qué herramienta da esos datos.
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { ACCESSIBILITY_NOTES, type AccessibilityTopic } from "../docs/accessibility-notes";
import { publicSections } from "../docs/repo-markdown";
import { pageName } from "../docs/pages";
import { storyId } from "../docs/storybook-id";
import { type ComponentInfo, componentBlocks, componentFile, listComponents } from "./components";

export interface DocPage {
  /** Id de Storybook, el mismo de la URL: `foundations-colors`. */
  id: string;
  /** Título de la barra lateral: `Foundations/Colors`. */
  title: string;
  /** Ruta relativa a la raíz del paquete. */
  file: string;
  /** Si es la página de un componente, sus datos. */
  component?: ComponentInfo;
}

export const docId = storyId;

const STORIES_DIR = join("src", "stories");

export function listDocs(root: string): DocPage[] {
  const files = readdirSync(join(root, STORIES_DIR), { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => join(STORIES_DIR, f).replace(/\\/g, "/"));
  const pages: DocPage[] = [];
  for (const file of files) {
    const title = readFileSync(join(root, file), "utf8").match(/<Meta\s+title="([^"]+)"/)?.[1];
    if (title) pages.push({ id: docId(title), title, file });
  }
  for (const component of listComponents(root)) {
    const { name, title } = component;
    pages.push({ id: docId(title), title, file: componentFile(name), component });
  }
  return pages.sort((a, b) => a.title.localeCompare(b.title));
}

export function readDoc(root: string, page: DocPage): string {
  const file = join(root, page.file);
  const raw = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const source = page.component ? componentBlocks(raw, page.component, listComponents(root)) : raw;
  return mdxToMarkdown(source, (spec) => readFileSync(resolve(dirname(file), spec), "utf8"));
}

const accessibilityNote = (of: string) => {
  const { good, bad } = ACCESSIBILITY_NOTES[of as AccessibilityTopic];
  return `- **Do:** ${good.shows} ${good.why}\n- **Don't:** ${bad.shows} ${bad.why}`;
};

/** Qué herramienta da los datos de cada tabla generada. */
const GENERATED: Record<string, (props: Record<string, string>) => string> = {
  ColorList: (p) => colorsNote(p.use),
  ChartScale: () => tokensNote("chart"),
  ChartSeries: () => tokensNote("chart"),
  SpacingScale: () => tokensNote("spacing"),
  ContentSizes: () => tokensNote("container"),
  Breakpoints: () => tokensNote("breakpoint"),
  RadiiScale: () => tokensNote("radius"),
  ShadowScale: () => tokensNote("shadow"),
  ShadowUsage: () => tokensNote("shadow"),
  EaseScale: () => tokensNote("ease"),
  DurationScale: () => tokensNote("duration"),
  BorderWidthScale: () => tokensNote("border-width"),
  OpacityScale: () => tokensNote("opacity"),
  LayerScale: () => tokensNote("z-index"),
  HeadingStyles: () => tokensNote("text"),
  TextStyles: () => tokensNote("text"),
  MonoStyles: () => tokensNote("text"),
  FontFamilies: () => tokensNote("font"),
  ContrastExample: () => "- **Do:** una fecha que se lee sin esfuerzo.\n- **Don't:** la misma fecha en un gris tan claro que cuesta leerla.",
  AccessibilityExample: (p) => accessibilityNote(p.of ?? ""),
  Catalog: () => "_[Buscador de componentes: consúltalos con `list_components`.]_",
};

const tokensNote = (group: string) =>
  `_[Tabla generada desde \`theme.css\`: consúltala con \`list_tokens\` y \`group: "${group}"\`.]_`;

/** Las secciones de Colors reúnen fondo, texto y borde; `focus` es de un solo grupo. */
const colorsNote = (use = "") =>
  use === "focus"
    ? tokensNote("effect")
    : '_[Tabla generada desde `theme.css`: consúltala con `list_tokens` y los grupos `background`, `foreground` y `border`.]_';

const attrs = (raw: string): Record<string, string> =>
  Object.fromEntries([...raw.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1]!, m[2]!]));

/** `?path=/docs/foundations-colors--docs` → `doc:foundations-colors` (se lee con get_doc). */
const docLink = (href: string) => href.replace(/^\?path=\/docs\/([a-z0-9-]+)--docs(#.*)?$/, "doc:$1");

/**
 * `readRaw` lee un archivo importado con `?raw` (ruta relativa a la página):
 * así `<RepoMarkdown source={x} />` se cambia por el Markdown de ese archivo.
 */
export function mdxToMarkdown(source: string, readRaw?: (path: string) => string): string {
  const raws = new Map<string, string>();
  for (const [, name, path] of source.matchAll(/^import (\w+) from "([^"]+)\?raw";/gm)) raws.set(name!, path!);
  const inserts: string[] = [];
  const text = source
    .replace(/\r\n/g, "\n")
    .replace(/<RepoMarkdown\s+source=\{(\w+)\}\s*\/>/g, (_, name: string) => {
      const path = raws.get(name);
      if (!path || !readRaw) return "";
      return `\u0001${inserts.push(publicSections(readRaw(path))) - 1}\u0001`;
    });
  // Los bloques de código se dejan tal cual: pueden llevar HTML de ejemplo.
  const parts = text.split(/(^```[\s\S]*?^```)/m);
  const title = source.match(/<Meta\s+title="([^"]+)"/)?.[1] ?? "";
  const out = parts.map((part, i) => (i % 2 === 1 ? part : convertProse(part, title))).join("");
  return out
    .replace(/\u0001(\d+)\u0001/g, (_, n: string) => inserts[Number(n)]!)
    .replace(/\n{3,}/g, "\n\n")
    .trim() + "\n";
}

function convertProse(input: string, pageTitle: string): string {
  // El código en línea también se protege: puede contener `<html …>`.
  const spans: string[] = [];
  let s = input.replace(/`[^`\n]+`/g, (m) => `\u0000${spans.push(m) - 1}\u0000`);

  s = s
    .replace(/^import .*;\s*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/<Meta\b[^>]*\/>/g, "");

  // Componentes que se cierran solos: tablas generadas o elementos visuales.
  s = s.replace(/^[ \t]*(?=<[A-Z])/gm, "");
  s = s.replace(/<([A-Z]\w*)\b([^>]*?)\/>/g, (_, name: string, raw: string) => {
    const props = attrs(raw);
    if (GENERATED[name]) return GENERATED[name]!(props);
    if (name === "PageFooter") return relatedList(raw);
    if (name === "TeamMember") return `- ${props.name ?? ""}${props.role ? ` · ${props.role}` : ""}`;
    return "";
  });

  // Componentes con contenido. La cabecera: el título de la página (o el de `title`) y la descripción.
  s = s.replace(/<PageHeader\b([^>]*)>([\s\S]*?)<\/PageHeader>/g, (_, raw: string, inner: string) => {
    const heading = attrs(raw).title ?? pageTitle.split("/").at(-1);
    return `# ${heading}\n\n${inner.trim()}`;
  });
  s = s.replace(/<Callout\b([^>]*)>([\s\S]*?)<\/Callout>/g, (_, raw: string, inner: string) => {
    const title = attrs(raw).title;
    const body = inlineHtml(inner.replace(/<\/p>/g, "</p>\n"))
      .split("\n")
      .map((l) => l.trim())
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return [title ? `**${title}**` : "", body]
      .filter(Boolean)
      .join("\n\n")
      .split("\n")
      .map((l) => (l ? `> ${l}` : ">"))
      .join("\n");
  });
  s = s.replace(/<SectionCard\b([^>]*)>([\s\S]*?)<\/SectionCard>/g, (_, raw: string, inner: string) => {
    const { title = "", href } = attrs(raw);
    const label = href ? `[${title}](${docLink(href)})` : title;
    return `- **${label}:** ${inlineHtml(inner).replace(/\s+/g, " ").trim()}`;
  });
  s = s.replace(/<\/?[A-Z]\w*\b[^>]*>/g, "");

  s = inlineHtml(s);
  s = s.replace(/\]\((\?path=\/docs\/[^)]+)\)/g, (_, href: string) => `](${docLink(href)})`);
  s = s.replace(/^[ \t]+$/gm, "");

  return s.replace(/\u0000(\d+)\u0000/g, (_, n: string) => spans[Number(n)]!);
}

/** El footer: solo las páginas relacionadas, como enlaces que se leen con get_doc. */
function relatedList(raw: string): string {
  const titles = [...(raw.match(/related=\{\[([^\]]*)\]\}/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]!);
  if (!titles.length) return "";
  return ["## Relacionadas", "", ...titles.map((t) => `- [${pageName(t)}](doc:${docId(t)})`)].join("\n");
}

/** HTML de prosa a Markdown: code, strong, em, a y párrafos; el resto se quita. */
function inlineHtml(s: string): string {
  return s
    .replace(/<code>([\s\S]*?)<\/code>/g, "`$1`")
    .replace(/<(strong|b)>([\s\S]*?)<\/\1>/g, "**$2**")
    .replace(/<(em|i)>([\s\S]*?)<\/\1>/g, "_$2_")
    .replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href: string, label: string) => `[${label}](${docLink(href)})`)
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<\/p>/g, "\n")
    .replace(/<\/?[a-z][a-z0-9]*\b[^>]*>/g, "");
}
