/**
 * Busca en el código de una app las clases que no son de Humanist. Lo usan el comando `humanist-check` y la
 * herramienta `check_classes` del servidor MCP. Junta dos comprobaciones:
 *
 *  1. Lo que Tailwind acepta y Humanist no: números y valores a mano (`findOffSystem`).
 *  2. Lo que existe en Tailwind y no en Humanist, que falla sin avisar: `bg-red-500`, `p-7`. Se pregunta a Tailwind
 *     con y sin theme.css.
 *  3. Lo que no existe en ninguno de los dos, pero empieza como un token: `bg-card`, `bg-surfce`. Suele ser inventado o estar
 *     mal escrito. Solo se busca donde se escriben clases, y no cuenta lo que define el CSS de la app.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { findOffSystem } from "../tokens/off-system";
import { parseTheme, type ThemeModel } from "../tokens/parse-theme";

export interface Source {
  name: string;
  text: string;
}

export interface Finding {
  file: string;
  line: number;
  className: string;
  /** Qué poner en su lugar. */
  use: string;
}

const CSS = /\.(?:css|scss)$/;

/** Una línea con esta palabra, y la que le sigue, no se comprueban. */
const IGNORE = "humanist-ignore";

/** Un posible nombre de clase con guiones, con sus variantes: `md:hover:bg-red-500`. Si le sigue un paréntesis, es una función de CSS. */
const CANDIDATE = /(?<![\w@/.$-])(?:@?[\w-]+(?:\[[^\]\s]*\])?:)*!?-?[a-z]+(?:-[a-z0-9.]+)+(?:\/[\w.]+)?!?(?![\w(-])/g;
/** Clases de una sola palabra. Fuera de `class` son palabras corrientes (`shadow` como nombre de una prop). */
const BARE = /(?<![\w-])(?:[\w-]+:)*(?:shadow|rounded|blur|ring)(?![\w:-])/g;
const CLASS_ATTRIBUTE = /\bclass(?:Name)?=(?:"[^"]*"|'[^']*'|\{\s*(?:"[^"]*"|'[^']*'|`[^`]*`)\s*\})/g;

/** Las propiedades que en Humanist van con un token. Una clase de la app con otro nombre (`btn-primary`) no da aviso. */
const TOKEN_LIKE = /^-?(?:bg|text|font|fill|stroke|shadow|outline|z|ease|opacity|border(?:-[xytrblse])?|divide(?:-[xy])?|rounded(?:-(?:[trblse]|[trbl][trbl]|[se][se]))?|[pm][xytrblse]?|gap(?:-[xy])?|space-[xy]|(?:(?:min|max)-)?[wh]|size)-/;
/** Dónde empieza una expresión con clases: `className={` o una función que las junta. */
const CLASS_EXPRESSION = /\bclass(?:Name)?=\{|\b(?:clsx|cn|cx|cva|classNames|twMerge|twJoin)\(/g;
/** Un texto entre comillas. Si se compara (`kind === "text-area"`) o es una clave (`styles["bg-card"]`), no es una clase. */
const STRING = /(?<![=!]==?\s*|\[\s*)(?:"[^"\n]*"|'[^'\n]*'|`[^`]*`)/g;

/** Deja solo lo que se escribe como clase, sin mover las líneas. */
function onlyClasses(text: string): string {
  const kept: string[] = text.split("").map((c) => (c === "\n" ? c : " "));
  const keep = (from: number, to: number) => {
    for (let i = from; i < to; i++) kept[i] = text[i]!;
  };
  for (const m of text.matchAll(/\bclass(?:Name)?=(?:"[^"]*"|'[^']*')/g)) keep(m.index + m[0].search(/["']/), m.index + m[0].length);
  for (const m of text.matchAll(CLASS_EXPRESSION)) {
    const start = m.index + m[0].length;
    let end = start;
    for (let depth = 1; end < text.length; end++) {
      if (/[({]/.test(text[end]!)) depth++;
      else if (/[)}]/.test(text[end]!) && --depth === 0) break;
    }
    for (const s of text.slice(start, end).matchAll(STRING)) keep(start + s.index, start + s.index + s[0].length);
  }
  return kept.join("");
}

/** Las clases que define el CSS de la app: `.bg-pattern` y `@utility bg-pattern`. */
const definedIn = (css: string) => [...css.matchAll(/(?:\.|@utility\s+)(-?[a-z][\w-]*)/g)].map((m) => m[1]!);

/** Borra los comentarios sin mover las líneas. */
const withoutComments = (text: string) =>
  text.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?<=^|\s)\/\/[^\n]*/g, (c) => c.replace(/[^\n]/g, " "));

/** En CSS solo hay clases en `@apply`; lo demás son propiedades (`text-shadow`). */
const onlyApply = (text: string) => {
  const kept: string[] = text.split("").map((c) => (c === "\n" ? c : " "));
  for (const m of text.matchAll(/@apply\s[^;}]*/g)) for (let i = m.index; i < m.index + m[0].length; i++) kept[i] = text[i]!;
  return kept.join("");
};

/** `md:p-7` → `md\:p-7`, como lo escribe Tailwind en su selector. */
const escapeClass = (name: string) => name.replace(/[^\w-]/g, (c) => `\\${c}`).replace(/^-?\d/, (d) => (d.startsWith("-") ? `-\\3${d[1]} ` : `\\3${d} `));

/** El tema por defecto del Tailwind que tiene instalado la app. */
function tailwindTheme(): string {
  try {
    return createRequire(import.meta.url).resolve("tailwindcss/theme.css");
  } catch {
    throw new Error("Falta tailwindcss en la app: instálalo y vuelve a intentarlo.");
  }
}

/** Clases de la lista que generan algún estilo con ese tema. */
async function existing(css: string, names: string[]): Promise<Set<string>> {
  const { compile } = await import("tailwindcss");
  const out = (await compile(css)).build(names);
  return new Set(
    names.filter((name) => {
      const selector = `.${escapeClass(name)}`;
      for (let at = out.indexOf(selector); at >= 0; at = out.indexOf(selector, at + 1)) {
        if (!/[\w\\-]/.test(out[at + selector.length] ?? "")) return true;
      }
      return false;
    }),
  );
}

/** La clase sin sus variantes ni signos: `md:!-mt-7` → `mt-7`. */
const baseOf = (name: string) => name.slice(name.lastIndexOf(":") + 1).replace(/^!|!$/g, "").replace(/^-/, "");

/** Qué usar en lugar de una clase de Tailwind que no existe en Humanist. */
function suggest(name: string, model: ThemeModel): string {
  const base = baseOf(name);
  const list = (prefix: string, tokens: Array<{ name: string }>) => tokens.map((t) => `${prefix}-${t.name}`).join(", ");
  const color = base.match(/^(bg|text|border(?:-[xytrblse])?|divide|outline|fill|stroke|from|via|to|accent|caret|decoration)-(?:[a-z]+-\d+|black|white)$/)?.[1];
  if (color) return `Usa un color de Humanist (${color}-*)`;
  const step = base.match(/^([a-z-]+?)-(\d+(?:\.\d+)?)$/);
  if (step) {
    const prefix = step[1]!;
    const n = Number(step[2]);
    const tokens = /^(?:(?:min|max)-)?[wh]$|^size$|^basis$/.test(prefix) ? model.sizing : model.spacing;
    const steps = tokens.map((t) => Number(t.name)).filter((s) => !Number.isNaN(s)).sort((a, b) => a - b);
    // El paso existe: lo que no es de Humanist es la variante (`@7xl:p-4`).
    if (steps.includes(n)) return `Usa una variante que exista: ${[...model.breakpoints.map((b) => `${b.name}:`), ...model.containers.map((c) => `@${c.name}:`)].join(", ")}`;
    const sign = /(?:^|:)!?-/.test(name) ? "-" : "";
    return `Usa ${[steps.filter((s) => s < n).at(-1), steps.find((s) => s > n)].filter((s) => s !== undefined).map((s) => `${sign}${prefix}-${s}`).join(" o ")}`;
  }
  if (/^rounded\b/.test(base)) return `Usa ${list("rounded", model.radii)}`;
  if (/^shadow\b/.test(base)) return `Usa ${list("shadow", model.shadows)}`;
  if (/^text-(?:xs|sm|base|lg|\d?xl)$/.test(base)) return `Usa ${list("text", model.text)}`;
  if (/^font-/.test(base)) return `Usa ${list("font", [...model.fonts, ...model.weights])}`;
  if (/^leading-/.test(base)) return "Quítala: el estilo de texto ya trae su interlineado";
  if (/^tracking-/.test(base)) return "Quítala: el estilo de texto ya trae su interletrado";
  if (/^animate-/.test(base)) return "Usa animate-spin, la única animación que hay";
  if (/^max-w-/.test(base)) return `Usa ${list("max-w", model.containers)}`;
  return "Es de Tailwind y no existe en Humanist";
}

/** Cuántas letras hay que cambiar para pasar de una palabra a otra. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)));
    row = next;
  }
  return row[b.length]!;
}

/** Una clase inventada: propone la más parecida si parece mal escrita. Si no, no adivina. */
function suggestReal(name: string, model: ThemeModel): string {
  const base = baseOf(name);
  const real = [
    ...model.tokens.flatMap((t) => t.classes),
    ...model.text.map((t) => `text-${t.name}`),
    ...model.radii.map((t) => `rounded-${t.name}`),
    ...model.shadows.map((t) => `shadow-${t.name}`),
    ...[...model.fonts, ...model.weights].map((t) => `font-${t.name}`),
    ...model.zIndex.map((t) => `z-${t.name}`),
  ];
  const prefix = base.slice(0, base.indexOf("-") + 1);
  const [best] = real
    .filter((c) => c.startsWith(prefix))
    .map((c) => ({ c, d: distance(base, c) }))
    .sort((a, b) => a.d - b.d);
  // Una letra de cada cuatro, y dos como mucho: `bg-card` no es un `bg-gray` mal escrito.
  const typo = best && best.d <= Math.min(2, Math.floor((base.length - prefix.length) / 4));
  return typo ? `No existe. ¿Querías ${best.c}?` : "No existe. Busca por su función la que sirve, con list_tokens o en Foundations";
}

/** Comprueba varios archivos. `root` es la raíz del paquete de Humanist. */
export async function checkClasses(root: string, sources: Source[]): Promise<Finding[]> {
  const theme = readFileSync(join(root, "src", "styles", "theme.css"), "utf8");
  const model = parseTheme(theme);
  const findings: Finding[] = [];
  const seen: Array<{ file: string; line: number; className: string; inClass?: boolean }> = [];
  const own = new Set(sources.filter((s) => CSS.test(s.name)).flatMap((s) => definedIn(withoutComments(s.text))));

  for (const { name: file, text } of sources) {
    const original = text.replace(/\r\n/g, "\n");
    const ignored = original.split("\n").map((l) => l.includes(IGNORE));
    const clean = withoutComments(original);
    const code = CSS.test(file) ? onlyApply(clean) : clean;
    const classes = (CSS.test(file) ? code : onlyClasses(code)).split("\n");
    const skip = (line: number) => ignored[line] || ignored[line - 1];

    code.split("\n").forEach((content, line) => {
      if (skip(line)) return;
      for (const { className, message } of findOffSystem(content, model)) {
        findings.push({ file, line: line + 1, className, use: message.slice(message.indexOf("Usa ")) });
      }
      for (const [className] of content.matchAll(CANDIDATE)) seen.push({ file, line: line + 1, className });
      for (const [className] of classes[line]!.matchAll(CANDIDATE)) seen.push({ file, line: line + 1, className, inClass: true });
    });
    for (const attribute of code.matchAll(CLASS_ATTRIBUTE)) {
      for (const word of attribute[0].matchAll(BARE)) {
        const line = code.slice(0, attribute.index + word.index).split("\n").length;
        if (skip(line - 1)) continue;
        if (word[0].endsWith("ring")) findings.push({ file, line, className: word[0], use: "Usa outline-2 con outline-focus para el foco, o border-*" });
        else seen.push({ file, line, className: word[0] });
      }
    }
  }

  const names = [...new Set(seen.map((s) => s.className))];
  if (names.length) {
    const defaults = readFileSync(tailwindTheme(), "utf8");
    const [tailwind, humanist, bases] = await Promise.all([
      existing(`${defaults}\n@tailwind utilities;`, names),
      existing(`${defaults}\n${theme}\n@tailwind utilities;`, names),
      existing(`${defaults}\n${theme}\n@tailwind utilities;`, [...new Set(names.map(baseOf))]),
    ]);
    for (const { inClass, ...s } of seen) {
      if (humanist.has(s.className)) continue;
      const base = baseOf(s.className);
      if (tailwind.has(s.className)) findings.push({ ...s, use: suggest(s.className, model) });
      // Con una variante propia de la app (`tablet:p-4`), la clase sí existe.
      else if (inClass && TOKEN_LIKE.test(base) && !own.has(base) && !bases.has(base)) findings.push({ ...s, use: suggestReal(s.className, model) });
    }
  }

  const unique = new Map(findings.map((f) => [`${f.file}:${f.line}:${f.className}`, f]));
  return [...unique.values()].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}
