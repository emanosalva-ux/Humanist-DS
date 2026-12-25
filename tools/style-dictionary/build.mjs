/**
 * Genera src/styles/theme.css desde los JSON de tokens/ con Style Dictionary.
 *
 *   npm run build:tokens
 *
 * Style Dictionary lee los JSON, une los archivos y resuelve las referencias. Aquí está lo que es de
 * Humanist: con qué nombre de Tailwind se escribe cada grupo, que es lo que decide qué clases existen.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import StyleDictionary from "style-dictionary";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
export const OUTPUT = "src/styles/theme.css";

/** Tema de :root. Los demás son una carpeta más en tokens/semantic/themes. */
const BASE = "light";
/** La página cuando sigue al sistema y este está en dark. */
const SYSTEM_DARK = `:root:not([data-theme="light"])`;

/** Grupos cuyo valor cambia por tema → nombre de Tailwind que crea sus clases. */
const THEMED = {
  background: (n) => [`--background-color-${n}`], // bg-*
  foreground: (n) => [`--text-color-${n}`], // text-*
  border: (n) => [`--border-color-${n}`], // border-* · divide-*
  chart: (n) => [`--color-chart-${n}`], // fill-chart-* · stroke-chart-* · bg-chart-* · text-chart-*
  // El foco se dibuja solo con outline. Los colores de sombra no tienen clase: son parte de shadow-*.
  effect: (n) => (n === "focus" ? ["--outline-color-focus"] : []),
};

/** Grupos con un solo valor para todos los temas. */
const FIXED = {
  breakpoint: "--breakpoint", // md:* · max-md:*
  container: "--container", // max-w-sm · @sm:*
  spacing: "--spacing", // p-* · m-* · gap-* · space-* · inset-*
  radius: "--radius", // rounded-*
  "border-width": "--border-width", // border-2 · border-4 · border-8
  opacity: "--opacity", // opacity-*
  "z-index": "--z-index", // z-*
  duration: "--transition-duration", // duration-*
  ease: "--ease", // ease-*
  font: "--font", // font-sans · font-mono
  "font-weight": "--font-weight", // font-bold… Son primitivos, los únicos con clase.
  tracking: "--tracking", // tracking-wide
};

/** Clases de ancho y alto. Van aparte de spacing para que exista w-208 sin crear p-208. */
const SIZING = ["width", "height", "size", "min-width", "max-width", "min-height", "max-height", "flex-basis"];

/** Se quita lo que Tailwind trae, para que solo existan las clases de Humanist. */
const RESETS = ["--color-*", "--shadow-*", "--text-*", "--font-weight-*", "--tracking-*", "--radius-*", "--ease-*", "--breakpoint-*", "--container-*", "--spacing", "--spacing-*", "--leading-*", "--blur-*", "--drop-shadow-*", "--inset-shadow-*", "--text-shadow-*", "--perspective-*", "--animate-*", "--font-serif"];

/** Primitivos sin variable propia: su valor se escribe donde se usa. */
const INLINED = ["family", "font-size", "line-height", "letter-spacing"];
/** Grupos con su propia función, más abajo. */
const OTHER = ["color", "scale", "alpha", "sizing", "shadow", "text"];

const groupOf = (t) => t.path[0];
const nameOf = (t) => t.path.slice(1).join("-");
const isRef = (v) => typeof v === "string" && /^\{[^{}]+\}$/.test(v);
/** `{color.neutral.50}` → `var(--palette-neutral-50)`: --color-* es el nombre con el que Tailwind crea clases. */
const varOf = (ref) => `var(--${ref.slice(1, -1).replace(/^color\./, "palette.").replaceAll(".", "-")})`;
const length = ({ value, unit }) => (value === 0 ? "0" : `${value}${unit}`);
const percent = (n) => `${Math.round(n * 100)}%`;
const family = (names) => names.map((n) => (/\s/.test(n) ? `"${n}"` : n)).join(", ");

/** El valor de un token simple, como referencia a su primitivo si la tiene. */
function valueOf(token) {
  const { $value, $type, original } = token;
  // Con el valor ya resuelto: las variantes @sm: no admiten var().
  if (groupOf(token) === "container") return length($value);
  if ($type === "fontFamily") return family($value);
  // Su primitivo no tiene variable (INLINED).
  if (groupOf(token) === "tracking") return length($value);
  if (isRef(original.$value)) return varOf(original.$value);
  if ($type === "cubicBezier") return `cubic-bezier(${$value.join(", ")})`;
  if (typeof $value === "object") return length($value);
  // El orden de una capa, sin unidad.
  if (groupOf(token) === "z-index") return String($value);
  // Una proporción, como radius.full: 1 es el 100 %.
  if ($type === "number") return percent($value);
  return String($value);
}

/** Un color de un tema; con `$extensions.alpha`, translúcido. */
function colorOf({ original: { $value, $extensions } }) {
  const color = varOf($value);
  return $extensions?.alpha ? `color-mix(in srgb, ${color} ${varOf($extensions.alpha)}, transparent)` : color;
}

/** Una medida de sombra. Las negativas van como valor en el JSON: se busca su paso de la escala. */
function shadowLength(v, scale) {
  if (isRef(v)) return v === "{scale.0}" ? "0" : varOf(v);
  const step = scale.find((s) => s.$value.unit === v.unit && s.$value.value === -v.value);
  if (!step) throw new Error(`Sombra: ${length(v)} no es un paso de la escala`);
  return `calc(var(--scale-${nameOf(step)}) * -1)`;
}

async function loadTheme(root, theme) {
  const sd = new StyleDictionary({
    include: [`${root}/tokens/primitive/*.tokens.json`],
    source: [`${root}/tokens/semantic/*.tokens.json`, `${root}/tokens/semantic/themes/${theme}/*.tokens.json`],
    log: { warnings: "error", verbosity: "verbose" },
    platforms: { css: { transforms: ["name/kebab"] } },
  });
  return (await sd.getPlatformTokens("css")).allTokens;
}

const block = (prelude, sections) =>
  `${prelude} {\n${sections.map(([title, lines]) => [`  /* ${title} */`, ...lines.map((l) => `  ${l}`)].join("\n")).join("\n\n")}\n}\n`;

/** El theme.css completo, como texto. */
export async function buildTheme(root = ROOT) {
  const dir = resolve(root).replaceAll("\\", "/");
  const base = await loadTheme(dir, BASE);
  const of = (tokens, group) => tokens.filter((t) => groupOf(t) === group);

  const known = new Set([...Object.keys(THEMED), ...Object.keys(FIXED), ...INLINED, ...OTHER]);
  const unknown = [...new Set(base.map(groupOf))].filter((g) => !known.has(g));
  if (unknown.length) throw new Error(`Grupos sin nombre de Tailwind en tools/style-dictionary/build.mjs: ${unknown.join(", ")}`);

  const scale = of(base, "scale");
  const primitives = [
    ["Color", of(base, "color").map((t) => `--palette-${nameOf(t)}: ${t.$value.hex};`)],
    ["Escala", scale.map((t) => `--scale-${nameOf(t)}: ${t.$value.value}${t.$value.unit};`)],
    ["Opacidad", of(base, "alpha").map((t) => `--alpha-${nameOf(t)}: ${percent(t.$value)};`)],
  ];
  const roles = (tokens) => Object.keys(THEMED).map((g) => [g, of(tokens, g).map((t) => `--${g}-${nameOf(t)}: ${colorOf(t)};`)]);

  const inline = [
    ["Lo que Tailwind trae y Humanist no usa", RESETS.map((n) => `${n}: initial;`)],
    ...Object.entries(THEMED).map(([g, names]) => [g, of(base, g).flatMap((t) => names(nameOf(t)).map((n) => `${n}: var(--${g}-${nameOf(t)});`))]),
    // sizing.full no hace falta: w-full, max-w-full… ya son de Tailwind.
    ...SIZING.map((p) => [`sizing · ${p}`, of(base, "sizing").filter((t) => nameOf(t) !== "full").map((t) => `--${p}-${nameOf(t)}: ${valueOf(t)};`)]),
    [
      "shadow",
      of(base, "shadow").map((t) => {
        const layers = [t.original.$value].flat().map((s) => [...[s.offsetX, s.offsetY, s.blur, s.spread].map((v) => shadowLength(v, scale)), varOf(s.color)].join(" "));
        return `--shadow-${nameOf(t)}: ${layers.join(", ")};`;
      }),
    ],
  ];

  const text = of(base, "text").flatMap((t) => {
    const name = `--text-${nameOf(t)}`;
    const { fontSize, lineHeight, letterSpacing } = t.$value;
    return [
      `${name}: ${length(fontSize)};`,
      `${name}--line-height: ${length(lineHeight)};`,
      `${name}--letter-spacing: ${length(letterSpacing)};`,
      `${name}--font-weight: ${varOf(t.original.$value.fontWeight)};`,
    ];
  });
  const fixed = [
    ...Object.entries(FIXED).map(([g, prefix]) => [g, of(base, g).map((t) => `${prefix}-${nameOf(t)}: ${valueOf(t)};`)]),
    ["text", text],
    ["La única animación de Tailwind que se mantiene: la carga", ["--animate-spin: spin 1s linear infinite;"]],
    ["Lo que usa transition si no se dice nada", ["--default-transition-duration: var(--transition-duration-150);", "--default-transition-timing-function: var(--ease-out);"]],
  ];

  const others = readdirSync(join(root, "tokens/semantic/themes")).filter((t) => t !== BASE);
  const themes = [];
  for (const theme of others) {
    const sections = [["Esquema del navegador", [`color-scheme: ${theme.startsWith("dark") ? "dark" : "light"};`]], ...roles(await loadTheme(dir, theme))];
    // El dark va dos veces: el que sigue al sistema y el que fija data-theme.
    if (theme === "dark") themes.push(`@media (prefers-color-scheme: dark) {\n${block(`${SYSTEM_DARK}`, sections).trimEnd().replace(/^(?=.)/gm, "  ")}\n}\n`);
    themes.push(block(`:root[data-theme="${theme}"]`, sections));
  }

  return [
    `/* GENERADO: no lo edites. Sale de los JSON de tokens/ con \`npm run build:tokens\`.

   HUMANIST DESIGN SYSTEM · theme.css

     @import "tailwindcss";
     @import "./theme.css";

   Modo: sigue la preferencia del sistema. data-theme="light" o data-theme="dark" en <html> lo fija para toda la página.

   1. Primitivos: no generan clases ni se usan directo.
   2. Roles: un valor por tema, que apunta a un primitivo.
   3. Tema de Tailwind: une los roles y las medidas con sus clases. */
`,
    [
      "@custom-variant dark {",
      `  &:where(:root[data-theme="dark"], :root[data-theme="dark"] *) { @slot; }`,
      `  @media (prefers-color-scheme: dark) { &:where(${SYSTEM_DARK}, ${SYSTEM_DARK} *) { @slot; } }`,
      "}\n",
    ].join("\n"),
    block(":root", primitives),
    block(":root", [["Esquema del navegador", ["color-scheme: light;"]], ...roles(base)]),
    ...themes,
    block("@theme inline", inline),
    block("@theme", fixed),
  ].join("\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = join(ROOT, OUTPUT);
  const css = await buildTheme();
  // Se respetan los finales de línea del archivo, para que git no marque todo como cambiado.
  const crlf = existsSync(file) && readFileSync(file, "utf8").includes("\r\n");
  writeFileSync(file, crlf ? css.replaceAll("\n", "\r\n") : css);
  console.log(`${OUTPUT}: ${css.match(/^ {2}--/gm).length} variables`);
}
