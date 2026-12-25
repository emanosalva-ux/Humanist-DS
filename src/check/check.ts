/**
 * Busca en el código de una app las clases que no son de Humanist. Lo usan el comando `humanist-check` y la
 * herramienta `check_classes` del servidor MCP. Junta dos comprobaciones:
 *
 *  1. Lo que Tailwind acepta y Humanist no: números y valores a mano (`findOffSystem`).
 *  2. Lo que existe en Tailwind y no en Humanist, que falla sin avisar: `bg-red-500`, `p-7`. Se pregunta a Tailwind
 *     con y sin theme.css; así una clase propia de la app, que no conoce ninguno de los dos, no da aviso.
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

/** Una línea con esta palabra, y la que le sigue, no se comprueban. */
const IGNORE = "humanist-ignore";

/** Un posible nombre de clase con guiones, con sus variantes: `md:hover:bg-red-500`. Si le sigue un paréntesis, es una función de CSS. */
const CANDIDATE = /(?<![\w@/.$-])(?:@?[\w-]+(?:\[[^\]\s]*\])?:)*!?-?[a-z]+(?:-[a-z0-9.]+)+(?:\/[\w.]+)?!?(?![\w(-])/g;
/** Clases de una sola palabra. Fuera de `class` son palabras corrientes (`shadow` como nombre de una prop). */
const BARE = /(?<![\w-])(?:[\w-]+:)*(?:shadow|rounded|blur|ring)(?![\w:-])/g;
const CLASS_ATTRIBUTE = /\bclass(?:Name)?=(?:"[^"]*"|'[^']*'|\{\s*(?:"[^"]*"|'[^']*'|`[^`]*`)\s*\})/g;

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

/** Qué usar en lugar de una clase de Tailwind que no existe en Humanist. */
function suggest(name: string, model: ThemeModel): string {
  const base = name.slice(name.lastIndexOf(":") + 1).replace(/^!|!$/g, "").replace(/^-/, "");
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

/** Comprueba varios archivos. `root` es la raíz del paquete de Humanist. */
export async function checkClasses(root: string, sources: Source[]): Promise<Finding[]> {
  const theme = readFileSync(join(root, "src", "styles", "theme.css"), "utf8");
  const model = parseTheme(theme);
  const findings: Finding[] = [];
  const seen: Array<{ file: string; line: number; className: string }> = [];

  for (const { name: file, text } of sources) {
    const original = text.replace(/\r\n/g, "\n");
    const ignored = original.split("\n").map((l) => l.includes(IGNORE));
    const clean = withoutComments(original);
    const code = /\.(?:css|scss)$/.test(file) ? onlyApply(clean) : clean;
    const skip = (line: number) => ignored[line] || ignored[line - 1];

    code.split("\n").forEach((content, line) => {
      if (skip(line)) return;
      for (const { className, message } of findOffSystem(content, model)) {
        findings.push({ file, line: line + 1, className, use: message.slice(message.indexOf("Usa ")) });
      }
      for (const [className] of content.matchAll(CANDIDATE)) seen.push({ file, line: line + 1, className });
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
    const [tailwind, humanist] = await Promise.all([existing(`${defaults}\n@tailwind utilities;`, names), existing(`${defaults}\n${theme}\n@tailwind utilities;`, names)]);
    for (const s of seen) if (tailwind.has(s.className) && !humanist.has(s.className)) findings.push({ ...s, use: suggest(s.className, model) });
  }

  const unique = new Map(findings.map((f) => [`${f.file}:${f.line}:${f.className}`, f]));
  return [...unique.values()].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}
