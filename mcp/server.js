#!/usr/bin/env node
// Generado por `npm run build:mcp` desde src/mcp. No lo edites a mano.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
// src/tokens/parse-theme.ts
/** Estados del sistema y colores de categoría: primera palabra del rol (`success-subtle`, `green`). */
var STATUS = [
	"success",
	"warning",
	"error",
	"info"
];
var COLORS = [
	"green",
	"orange",
	"gray",
	"red",
	"purple",
	"blue",
	"yellow"
];
var INTERACTION = [
	"destructive",
	"link",
	"disabled"
];
var CATEGORIES = [
	"background",
	"foreground",
	"border",
	"chart",
	"effect"
];
function stripComments(css) {
	return css.replace(/\/\*[\s\S]*?\*\//g, "");
}
/** Divide el CSS en reglas de primer nivel (`prelude { body }`). Ignora `@x …;`. */
function parseRules(css) {
	const rules = [];
	let i = 0;
	let start = 0;
	while (i < css.length) {
		const ch = css[i];
		if (ch === ";") start = i + 1;
		else if (ch === "{") {
			let depth = 1;
			let j = i + 1;
			while (j < css.length && depth > 0) {
				if (css[j] === "{") depth++;
				else if (css[j] === "}") depth--;
				j++;
			}
			rules.push({
				prelude: css.slice(start, i).trim().replace(/\s+/g, " "),
				body: css.slice(i + 1, j - 1)
			});
			i = j;
			start = j;
			continue;
		}
		i++;
	}
	return rules;
}
/** Declaraciones `--nombre: valor;` de un cuerpo plano (sin reglas anidadas). */
function parseDecls(body) {
	const out = [];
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
	function push(chunk) {
		const idx = chunk.indexOf(":");
		if (idx < 0) return;
		const name = chunk.slice(0, idx).trim();
		if (!name.startsWith("--")) return;
		out.push({
			name,
			value: chunk.slice(idx + 1).trim().replace(/\s+/g, " ")
		});
	}
}
var toRecord = (decls) => Object.fromEntries(decls.map((d) => [d.name, d.value]));
function categoryOf(name) {
	const first = name.split("-")[0];
	return CATEGORIES.find((c) => c === first);
}
/** Subgrupo para la documentación (se deriva del nombre, no de los comentarios). */
function groupOf(name, category) {
	const second = name.split("-")[1] ?? "";
	if (category === "chart") return second;
	if (category === "effect") return second === "focus" ? "focus" : "shadow";
	if (category === "foreground" && second === "on") return "on-color";
	if (second === "brand") return category === "background" ? "brand" : category === "border" ? "interaction" : "base";
	if (name === "background-disabled") return "base";
	if (name === "border-default-hover" || name === "foreground-caption-selected") return "interaction";
	if (INTERACTION.includes(second) || /^background-(primary|secondary)-/.test(name)) return "interaction";
	if (STATUS.includes(second)) return "status";
	if (COLORS.includes(second)) return "color";
	return "base";
}
var NAMESPACES = {
	"background-color": (n) => [`bg-${n}`],
	"text-color": (n) => [`text-${n}`],
	"border-color": (n) => [`border-${n}`, `divide-${n}`],
	"outline-color": (n) => [`outline-${n}`],
	color: (n) => [
		`bg-${n}`,
		`text-${n}`,
		`fill-${n}`,
		`stroke-${n}`
	]
};
function parseTheme(source) {
	const top = parseRules(stripComments(source));
	const norm = (s) => s.replace(/\s+/g, "");
	const palette = {};
	const scale = {};
	const alpha = {};
	const light = {};
	let dark = {};
	let theme = {};
	let inline = {};
	for (const rule of top) {
		const p = norm(rule.prelude);
		if (p === ":root") for (const d of parseDecls(rule.body)) if (d.name.startsWith("--palette-")) palette[d.name.slice(10)] = d.value;
		else if (d.name.startsWith("--scale-")) scale[d.name.slice(8)] = d.value;
		else if (d.name.startsWith("--alpha-")) alpha[d.name.slice(8)] = d.value;
		else light[d.name] = d.value;
		else if (p === ":root[data-theme=\"dark\"]") dark = toRecord(parseDecls(rule.body));
		else if (p === "@theme") theme = {
			...theme,
			...toRecord(parseDecls(rule.body))
		};
		else if (p === "@themeinline") inline = {
			...inline,
			...toRecord(parseDecls(rule.body))
		};
	}
	const classesByTarget = /* @__PURE__ */ new Map();
	for (const [name, value] of Object.entries(inline)) {
		const m = name.match(/^--(background-color|text-color|border-color|outline-color|color)-(.+)$/);
		const target = value.match(/^var\(--([a-z0-9-]+)\)$/)?.[1];
		if (!m || !target) continue;
		const classes = NAMESPACES[m[1]](m[2]);
		classesByTarget.set(target, [...classesByTarget.get(target) ?? [], ...classes]);
	}
	const tokens = [];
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
			classes: classesByTarget.get(name) ?? []
		});
	}
	const pick = (prefix, source) => Object.entries(source).filter(([n]) => n.startsWith(prefix) && !n.slice(prefix.length).includes("--") && !n.includes("*")).map(([n, value]) => ({
		name: n.slice(prefix.length),
		value
	}));
	const text = pick("--text-", theme).map(({ name, value }) => ({
		name,
		size: value,
		lineHeight: theme[`--text-${name}--line-height`],
		letterSpacing: theme[`--text-${name}--letter-spacing`],
		weight: theme[`--text-${name}--font-weight`]
	}));
	const weights = pick("--font-weight-", theme).map(({ name, value }) => ({
		name,
		value
	}));
	const shadows = Object.entries(inline).filter(([n]) => n.startsWith("--shadow-") && !n.includes("*")).map(([n, value]) => ({
		name: n.slice(9),
		value
	}));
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
		sizing: pick("--width-", inline),
		borderWidths: pick("--border-width-", theme),
		containers: pick("--container-", theme),
		breakpoints: pick("--breakpoint-", theme),
		durations: pick("--transition-duration-", theme),
		fonts: pick("--font-", theme).filter((f) => !f.name.startsWith("weight-")),
		raw: {
			theme,
			inline
		}
	};
}
/** `1rem` → 16, `2px` → 2. Otro formato → undefined. */
function lengthToPx(value) {
	const m = value.trim().match(/^(-?[\d.]+)(rem|px)$/);
	if (!m) return void 0;
	return m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1]);
}
/**
* Sustituye `var(--scale-N)` por su valor en px, también dentro de un
* `calc(… * -1)`. Sirve para mostrar el valor real de un token que referencia
* la escala: `var(--scale-16)` → `16px`.
*/
function resolveScale(value, scale) {
	const px = (n) => {
		const v = scale[n];
		const num = v === void 0 ? void 0 : lengthToPx(v);
		return num === void 0 ? `var(--scale-${n})` : `${Number(num.toFixed(2))}px`;
	};
	return value.replace(/calc\(var\(--scale-([\w]+)\) \* -1\)/g, (_, n) => `-${px(n)}`).replace(/var\(--scale-([\w]+)\)/g, (_, n) => px(n));
}
// src/tokens/off-system.ts
/**
* Clases que Tailwind crea con cualquier valor y no son de Humanist: números (`border-3`, `opacity-50`) y valores a mano
* (`p-[6px]`, `w-(--ancho)`, `min-[900px]:`). No se pueden quitar desde el tema, así que un test busca si alguien las usa y dice cuál poner.
*/
function findOffSystem(text, model) {
	const steps = (tokens) => tokens.map((t) => Number(t.name)).sort((a, b) => a - b);
	const widths = steps(model.borderWidths);
	const durations = steps(model.durations);
	const opacities = model.opacity.map((o) => `opacity-${o.name}`);
	const layers = model.zIndex.map((z) => `z-${z.name}`).join(", ");
	const eases = model.ease.map((e) => `ease-${e.name}`);
	const near = (n, allowed, name) => {
		if (n === 0 || allowed.includes(n)) return void 0;
		return [allowed.filter((a) => a < n).at(-1), allowed.find((a) => a > n)].filter((a) => a !== void 0).map(name).join(" o ");
	};
	/** Los pasos más cercanos a una medida a mano: `p-[6px]` → `p-1 o p-2`. Si no es una medida, el grupo entero. */
	const nearPx = (prefix, value, allowed, unit) => {
		const n = (lengthToPx(value.slice(1, -1)) ?? NaN) / unit;
		if (allowed.includes(n)) return `${prefix}-${n}`;
		return n > 0 && near(n, allowed, (a) => `${prefix}-${a}`) || `un paso de ${prefix}-*`;
	};
	const spacing = steps(model.spacing);
	const sizing = steps(model.sizing);
	const BY_HAND = [
		[/^(?:scroll-)?[pm][xytrblse]?$|^gap(?:-[xy])?$|^space-[xy]$|^inset(?:-[xy])?$|^(?:top|right|bottom|left|start|end)$/, (p, v) => nearPx(p, v, spacing, 4)],
		[/^(?:(?:min|max)-)?[wh]$|^size$|^basis$/, (p, v) => nearPx(p, v, sizing, 4)],
		[/^rounded(?:-[a-z]{1,2})?$/, (p) => model.radii.map((r) => `${p}-${r.name}`).join(", ")],
		[/^(?:border|divide)(?:-[xytrblse])?$|^outline$/, (p) => `un grosor o un color de ${p}-*`],
		[/^shadow$/, () => model.shadows.map((s) => `shadow-${s.name}`).join(", ")],
		[/^(?:duration|delay)$/, () => durations.map((d) => `duration-${d}`).join(", ")],
		[/^ease$/, () => eases.join(", ")],
		[/^z$/, () => layers],
		[/^font$/, () => [...model.fonts, ...model.weights].map((f) => `font-${f.name}`).join(", ")],
		[/^leading$/, () => "un estilo de texto, que ya lo incluye (text-base, text-h2…)"],
		[/^tracking$/, () => `un estilo de texto, que ya lo incluye, o ${model.tracking.map((t) => `tracking-${t.name}`).join(", ")}`],
		[/^bg$/, (_, v) => /^\[(?:url|image|(?:repeating-)?(?:linear|radial|conic)-gradient)\b/.test(v) ? void 0 : "un color de bg-*"],
		[/^(?:text|fill|stroke|ring|from|via|to|accent|caret|decoration|placeholder)$/, (p) => p === "text" ? "un estilo o un color de text-*" : `un color de ${p}-*`]
	];
	const RULES = [
		[/^((?:border|divide)(?:-[xytrblse])?)-(\d+)$/, (m) => near(Number(m[2]), widths, (n) => n === 1 ? m[1] : `${m[1]}-${n}`)],
		[/^duration-(\d+)$/, (m) => near(Number(m[1]), durations, (n) => `duration-${n}`)],
		[/^opacity-(\d+(?:\.\d+)?|\[.+\]|\(.+\))$/, (m) => opacities.includes(m[0]) ? void 0 : m[1] === "0" ? "invisible o hidden" : m[1] === "100" ? "visible" : opacities.join(" o ")],
		[/^ease-linear$/, () => eases.join(", ")],
		[/^delay-(\d+)$/, (m) => near(Number(m[1]), durations, (n) => `delay-${n}`)],
		[/^leading-\d+$/, () => "un estilo de texto, que ya lo incluye (text-base, text-h2…)"],
		[/^(?:inset-)?ring(?:-offset)?-(\d+)$/, () => "outline-2 con outline-focus para el foco, o border-*"],
		[/^z-(\d+)$/, (m) => m[1] === "0" ? void 0 : layers],
		[/^outline-(\d+)$/, (m) => ["0", "2"].includes(m[1]) ? void 0 : "outline-2"]
	];
	const found = /* @__PURE__ */ new Map();
	const add = (className, use) => found.set(className, {
		className,
		message: `${className} no existe en Humanist. Usa ${use}`
	});
	for (const [word] of text.matchAll(/(?<![\w-])(?:[\w-]+(?:\[[^\]\s]*\])?:)*!?(?:opacity-(?:\[[^\]\s]+\]|\([^)\s]+\)|\d+\.\d+)|[a-z]+(?:-[a-z0-9]+)+)!?(?![\w-])/g)) {
		const base = word.slice(word.lastIndexOf(":") + 1).replaceAll("!", "");
		if (/(?:^|:)starting:opacity-0$/.test(word)) continue;
		for (const [pattern, suggest] of RULES) {
			const match = base.match(pattern);
			const use = match && suggest(match);
			if (use) add(word, use);
		}
	}
	for (const [word, prefix, value] of text.matchAll(/(?<![\w-])(?:[\w@-]+(?:\[[^\]\s]*\])?:)*!?-?([a-z]+(?:-[a-z]+)*)-(\[[^\]\s]+\]|\(--[^)\s]+\))!?(?![\w-]|:)/g)) {
		const use = BY_HAND.find(([pattern]) => pattern.test(prefix))?.[1](prefix, value);
		if (use) add(word, use);
	}
	for (const [variant, name] of text.matchAll(/(?<![\w@-])((?:@?(?:min|max)-|@)\[[^\]\s]+\]):/g)) add(variant, (name.startsWith("@") ? model.containers : model.breakpoints).map((b) => `${name.startsWith("@") ? "@" : ""}${b.name}:`).join(", "));
	return [...found.values()];
}
// src/check/check.ts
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
var CSS = /\.(?:css|scss)$/;
/** Una línea con esta palabra, y la que le sigue, no se comprueban. */
var IGNORE = "humanist-ignore";
/** Un posible nombre de clase con guiones, con sus variantes: `md:hover:bg-red-500`. Si le sigue un paréntesis, es una función de CSS. */
var CANDIDATE = /(?<![\w@/.$-])(?:@?[\w-]+(?:\[[^\]\s]*\])?:)*!?-?[a-z]+(?:-[a-z0-9.]+)+(?:\/[\w.]+)?!?(?![\w(-])/g;
/** Clases de una sola palabra. Fuera de `class` son palabras corrientes (`shadow` como nombre de una prop). */
var BARE = /(?<![\w-])(?:[\w-]+:)*(?:shadow|rounded|blur|ring)(?![\w:-])/g;
var CLASS_ATTRIBUTE = /\bclass(?:Name)?=(?:"[^"]*"|'[^']*'|\{\s*(?:"[^"]*"|'[^']*'|`[^`]*`)\s*\})/g;
/** Las propiedades que en Humanist van con un token. Una clase de la app con otro nombre (`btn-primary`) no da aviso. */
var TOKEN_LIKE = /^-?(?:bg|text|font|fill|stroke|shadow|outline|z|ease|opacity|border(?:-[xytrblse])?|divide(?:-[xy])?|rounded(?:-(?:[trblse]|[trbl][trbl]|[se][se]))?|[pm][xytrblse]?|gap(?:-[xy])?|space-[xy]|(?:(?:min|max)-)?[wh]|size)-/;
/** Dónde empieza una expresión con clases: `className={` o una función que las junta. */
var CLASS_EXPRESSION = /\bclass(?:Name)?=\{|\b(?:clsx|cn|cx|cva|classNames|twMerge|twJoin)\(/g;
/** Un texto entre comillas. Si se compara (`kind === "text-area"`) o es una clave (`styles["bg-card"]`), no es una clase. */
var STRING = /(?<![=!]==?\s*|\[\s*)(?:"[^"\n]*"|'[^'\n]*'|`[^`]*`)/g;
/** Deja solo lo que se escribe como clase, sin mover las líneas. */
function onlyClasses(text) {
	const kept = text.split("").map((c) => c === "\n" ? c : " ");
	const keep = (from, to) => {
		for (let i = from; i < to; i++) kept[i] = text[i];
	};
	for (const m of text.matchAll(/\bclass(?:Name)?=(?:"[^"]*"|'[^']*')/g)) keep(m.index + m[0].search(/["']/), m.index + m[0].length);
	for (const m of text.matchAll(CLASS_EXPRESSION)) {
		const start = m.index + m[0].length;
		let end = start;
		for (let depth = 1; end < text.length; end++) if (/[({]/.test(text[end])) depth++;
		else if (/[)}]/.test(text[end]) && --depth === 0) break;
		for (const s of text.slice(start, end).matchAll(STRING)) keep(start + s.index, start + s.index + s[0].length);
	}
	return kept.join("");
}
/** Las clases que define el CSS de la app: `.bg-pattern` y `@utility bg-pattern`. */
var definedIn = (css) => [...css.matchAll(/(?:\.|@utility\s+)(-?[a-z][\w-]*)/g)].map((m) => m[1]);
/** Borra los comentarios sin mover las líneas. */
var withoutComments = (text) => text.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?<=^|\s)\/\/[^\n]*/g, (c) => c.replace(/[^\n]/g, " "));
/** En CSS solo hay clases en `@apply`; lo demás son propiedades (`text-shadow`). */
var onlyApply = (text) => {
	const kept = text.split("").map((c) => c === "\n" ? c : " ");
	for (const m of text.matchAll(/@apply\s[^;}]*/g)) for (let i = m.index; i < m.index + m[0].length; i++) kept[i] = text[i];
	return kept.join("");
};
/** `md:p-7` → `md\:p-7`, como lo escribe Tailwind en su selector. */
var escapeClass = (name) => name.replace(/[^\w-]/g, (c) => `\\${c}`).replace(/^-?\d/, (d) => d.startsWith("-") ? `-\\3${d[1]} ` : `\\3${d} `);
/** El tema por defecto del Tailwind que tiene instalado la app. */
function tailwindTheme() {
	try {
		return createRequire(import.meta.url).resolve("tailwindcss/theme.css");
	} catch {
		throw new Error("Falta tailwindcss en la app: instálalo y vuelve a intentarlo.");
	}
}
/** Clases de la lista que generan algún estilo con ese tema. */
async function existing(css, names) {
	const { compile } = await import("tailwindcss");
	const out = (await compile(css)).build(names);
	return new Set(names.filter((name) => {
		const selector = `.${escapeClass(name)}`;
		for (let at = out.indexOf(selector); at >= 0; at = out.indexOf(selector, at + 1)) if (!/[\w\\-]/.test(out[at + selector.length] ?? "")) return true;
		return false;
	}));
}
/** La clase sin sus variantes ni signos: `md:!-mt-7` → `mt-7`. */
var baseOf = (name) => name.slice(name.lastIndexOf(":") + 1).replace(/^!|!$/g, "").replace(/^-/, "");
/** Qué usar en lugar de una clase de Tailwind que no existe en Humanist. */
function suggest(name, model) {
	const base = baseOf(name);
	const list = (prefix, tokens) => tokens.map((t) => `${prefix}-${t.name}`).join(", ");
	const color = base.match(/^(bg|text|border(?:-[xytrblse])?|divide|outline|fill|stroke|from|via|to|accent|caret|decoration)-(?:[a-z]+-\d+|black|white)$/)?.[1];
	if (color) return `Usa un color de Humanist (${color}-*)`;
	const step = base.match(/^([a-z-]+?)-(\d+(?:\.\d+)?)$/);
	if (step) {
		const prefix = step[1];
		const n = Number(step[2]);
		const steps = (/^(?:(?:min|max)-)?[wh]$|^size$|^basis$/.test(prefix) ? model.sizing : model.spacing).map((t) => Number(t.name)).filter((s) => !Number.isNaN(s)).sort((a, b) => a - b);
		if (steps.includes(n)) return `Usa una variante que exista: ${[...model.breakpoints.map((b) => `${b.name}:`), ...model.containers.map((c) => `@${c.name}:`)].join(", ")}`;
		const sign = /(?:^|:)!?-/.test(name) ? "-" : "";
		return `Usa ${[steps.filter((s) => s < n).at(-1), steps.find((s) => s > n)].filter((s) => s !== void 0).map((s) => `${sign}${prefix}-${s}`).join(" o ")}`;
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
function distance(a, b) {
	let row = Array.from({ length: b.length + 1 }, (_, i) => i);
	for (let i = 1; i <= a.length; i++) {
		const next = [i];
		for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)));
		row = next;
	}
	return row[b.length];
}
/** Una clase inventada: propone la más parecida si parece mal escrita. Si no, no adivina. */
function suggestReal(name, model) {
	const base = baseOf(name);
	const real = [
		...model.tokens.flatMap((t) => t.classes),
		...model.text.map((t) => `text-${t.name}`),
		...model.radii.map((t) => `rounded-${t.name}`),
		...model.shadows.map((t) => `shadow-${t.name}`),
		...[...model.fonts, ...model.weights].map((t) => `font-${t.name}`),
		...model.zIndex.map((t) => `z-${t.name}`)
	];
	const prefix = base.slice(0, base.indexOf("-") + 1);
	const [best] = real.filter((c) => c.startsWith(prefix)).map((c) => ({
		c,
		d: distance(base, c)
	})).sort((a, b) => a.d - b.d);
	return best && best.d <= Math.min(2, Math.floor((base.length - prefix.length) / 4)) ? `No existe. ¿Querías ${best.c}?` : "No existe. Busca por su función la que sirve, con list_tokens o en Foundations";
}
/** Comprueba varios archivos. `root` es la raíz del paquete de Humanist. */
async function checkClasses(root, sources) {
	const theme = readFileSync(join(root, "src", "styles", "theme.css"), "utf8");
	const model = parseTheme(theme);
	const findings = [];
	const seen = [];
	const own = new Set(sources.filter((s) => CSS.test(s.name)).flatMap((s) => definedIn(withoutComments(s.text))));
	for (const { name: file, text } of sources) {
		const original = text.replace(/\r\n/g, "\n");
		const ignored = original.split("\n").map((l) => l.includes(IGNORE));
		const clean = withoutComments(original);
		const code = CSS.test(file) ? onlyApply(clean) : clean;
		const classes = (CSS.test(file) ? code : onlyClasses(code)).split("\n");
		const skip = (line) => ignored[line] || ignored[line - 1];
		code.split("\n").forEach((content, line) => {
			if (skip(line)) return;
			for (const { className, message } of findOffSystem(content, model)) findings.push({
				file,
				line: line + 1,
				className,
				use: message.slice(message.indexOf("Usa "))
			});
			for (const [className] of content.matchAll(CANDIDATE)) seen.push({
				file,
				line: line + 1,
				className
			});
			for (const [className] of classes[line].matchAll(CANDIDATE)) seen.push({
				file,
				line: line + 1,
				className,
				inClass: true
			});
		});
		for (const attribute of code.matchAll(CLASS_ATTRIBUTE)) for (const word of attribute[0].matchAll(BARE)) {
			const line = code.slice(0, attribute.index + word.index).split("\n").length;
			if (skip(line - 1)) continue;
			if (word[0].endsWith("ring")) findings.push({
				file,
				line,
				className: word[0],
				use: "Usa outline-2 con outline-focus para el foco, o border-*"
			});
			else seen.push({
				file,
				line,
				className: word[0]
			});
		}
	}
	const names = [...new Set(seen.map((s) => s.className))];
	if (names.length) {
		const defaults = readFileSync(tailwindTheme(), "utf8");
		const [tailwind, humanist, bases] = await Promise.all([
			existing(`${defaults}\n@tailwind utilities;`, names),
			existing(`${defaults}\n${theme}\n@tailwind utilities;`, names),
			existing(`${defaults}\n${theme}\n@tailwind utilities;`, [...new Set(names.map(baseOf))])
		]);
		for (const { inClass, ...s } of seen) {
			if (humanist.has(s.className)) continue;
			const base = baseOf(s.className);
			if (tailwind.has(s.className)) findings.push({
				...s,
				use: suggest(s.className, model)
			});
			else if (inClass && TOKEN_LIKE.test(base) && !own.has(base) && !bases.has(base)) findings.push({
				...s,
				use: suggestReal(s.className, model)
			});
		}
	}
	return [...new Map(findings.map((f) => [`${f.file}:${f.line}:${f.className}`, f])).values()].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
}
var background_tokens_default = { background: {
	"$type": "color",
	"primary": {
		"$value": "{color.neutral.10}",
		"$description": "Fondo principal: el lienzo de la pantalla. No es el color de marca, que es bg-brand",
		"$extensions": { "group": "base" }
	},
	"secondary": {
		"$value": "{color.neutral.40}",
		"$description": "Fondo secundario: el frame del UI Shell y los controles de 24 px o menos de alto o de ancho. Encima solo van text-default, text-brand y text-caption",
		"$extensions": { "group": "base" }
	},
	"surface": {
		"$value": "{color.neutral.50}",
		"$description": "Capa de contenido sobre la página. Ej.: card, panel, tabla",
		"$extensions": { "group": "base" }
	},
	"raised": {
		"$value": "{color.neutral.10}",
		"$description": "Elementos elevados sobre la página. Siempre con una sombra (shadow-sm a shadow-lg), porque tiene el mismo color que bg-primary. Ej.: menú, popover, modal, toast",
		"$extensions": { "group": "base" }
	},
	"overlay": {
		"$value": "{color.neutral.950}",
		"$description": "Velo detrás de modales y drawers",
		"$extensions": {
			"group": "base",
			"alpha": "{alpha.30}"
		}
	},
	"loading": {
		"$value": "{color.neutral.100}",
		"$description": "Bloque que ocupa el lugar de un contenido que aún no llega. Sin texto encima. Ej.: skeleton, imagen en carga",
		"$extensions": { "group": "base" }
	},
	"loading-highlight": {
		"$value": "{color.neutral.50}",
		"$description": "Franja que recorre bg-loading mientras carga. Siempre junto a ella y más clara que ella",
		"$extensions": { "group": "base" }
	},
	"track": {
		"$value": "{color.neutral.150}",
		"$description": "Pista de un control apagado. Encendido, usa bg-brand. Sin texto encima. Ej.: switch",
		"$extensions": { "group": "base" }
	},
	"brand": {
		"$value": "{color.primary.600}",
		"$description": "Fondo de la acción principal (CTA) y de lo que lleva el color de marca. El texto encima es text-on-brand",
		"$extensions": { "group": "brand" }
	},
	"brand-hover": {
		"$value": "{color.primary.700}",
		"$description": "Hover de bg-brand",
		"$extensions": { "group": "brand" }
	},
	"brand-pressed": {
		"$value": "{color.primary.800}",
		"$description": "bg-brand mientras se presiona",
		"$extensions": { "group": "brand" }
	},
	"disabled": {
		"$value": "{color.neutral.100}",
		"$description": "Fondo de un control deshabilitado. El texto encima es text-on-disabled",
		"$extensions": { "group": "interaction" }
	},
	"primary-hover": {
		"$value": "{color.neutral.50}",
		"$description": "Hover de lo interactivo que va sobre bg-primary y no tiene fondo en reposo. Ej.: botón secondary, fila, ítem de menú",
		"$extensions": { "group": "interaction" }
	},
	"primary-pressed": {
		"$value": "{color.neutral.100}",
		"$description": "Esos mismos elementos mientras se presionan. El texto encima es text-default o text-brand",
		"$extensions": { "group": "interaction" }
	},
	"primary-selected": {
		"$value": "{color.primary.200}",
		"$description": "Fila, opción o ítem seleccionado. Siempre con otra señal, como un check o texto en bold. El texto encima es text-default, text-secondary o text-caption-selected",
		"$extensions": { "group": "interaction" }
	},
	"secondary-hover": {
		"$value": "{color.neutral.100}",
		"$description": "Hover de lo que tiene bg-secondary o va sobre él. Ej.: control de 24 px o menos, ítem del UI Shell. El texto encima es text-default o text-brand",
		"$extensions": { "group": "interaction" }
	},
	"secondary-pressed": {
		"$value": "{color.neutral.200}",
		"$description": "Esos mismos elementos mientras se presionan. El texto encima es text-default o text-brand",
		"$extensions": { "group": "interaction" }
	},
	"surface-hover": {
		"$value": "{color.neutral.100}",
		"$description": "Hover de lo interactivo que tiene bg-surface en reposo. Ej.: card o panel pulsable. El texto encima es text-default, text-secondary, text-brand o text-link",
		"$extensions": { "group": "interaction" }
	},
	"destructive": {
		"$value": "{color.red.50}",
		"$description": "Fondo de una acción que borra o no se puede deshacer. El texto encima es text-destructive",
		"$extensions": { "group": "interaction" }
	},
	"destructive-hover": {
		"$value": "{color.red.100}",
		"$description": "Hover de una acción destructiva",
		"$extensions": { "group": "interaction" }
	},
	"destructive-pressed": {
		"$value": "{color.red.200}",
		"$description": "Acción destructiva mientras se presiona",
		"$extensions": { "group": "interaction" }
	},
	"success": {
		"$value": "{color.green.600}",
		"$description": "Fondo fuerte de éxito. El texto encima es text-on-success",
		"$extensions": { "group": "status" }
	},
	"warning": {
		"$value": "{color.yellow.400}",
		"$description": "Fondo fuerte de advertencia. El texto encima es text-on-warning",
		"$extensions": { "group": "status" }
	},
	"error": {
		"$value": "{color.red.500}",
		"$description": "Fondo fuerte de error. El texto encima es text-on-error",
		"$extensions": { "group": "status" }
	},
	"info": {
		"$value": "{color.blue.600}",
		"$description": "Fondo fuerte de información. El texto encima es text-on-info",
		"$extensions": { "group": "status" }
	},
	"success-subtle": {
		"$value": "{color.green.100}",
		"$description": "Fondo suave de éxito. Ej.: alerta, toast, banner",
		"$extensions": { "group": "status" }
	},
	"warning-subtle": {
		"$value": "{color.yellow.50}",
		"$description": "Fondo suave de advertencia. Ej.: alerta, toast, banner",
		"$extensions": { "group": "status" }
	},
	"error-subtle": {
		"$value": "{color.red.100}",
		"$description": "Fondo suave de error. Ej.: alerta, toast, banner",
		"$extensions": { "group": "status" }
	},
	"info-subtle": {
		"$value": "{color.blue.100}",
		"$description": "Fondo suave de información. Ej.: alerta, toast, banner",
		"$extensions": { "group": "status" }
	},
	"green": {
		"$value": "{color.green.600}",
		"$description": "Fondo fuerte de la categoría green, sin significado de estado. El texto encima es text-on-green. Ej.: avatar",
		"$extensions": { "group": "category" }
	},
	"orange": {
		"$value": "{color.orange.500}",
		"$description": "Fondo fuerte de la categoría orange, sin significado de estado. El texto encima es text-on-orange. Ej.: avatar",
		"$extensions": { "group": "category" }
	},
	"gray": {
		"$value": "{color.neutral.600}",
		"$description": "Fondo fuerte de la categoría gray, sin significado de estado. El texto encima es text-on-gray. Ej.: avatar",
		"$extensions": { "group": "category" }
	},
	"red": {
		"$value": "{color.red.600}",
		"$description": "Fondo fuerte de la categoría red, sin significado de estado. El texto encima es text-on-red. Ej.: avatar",
		"$extensions": { "group": "category" }
	},
	"purple": {
		"$value": "{color.purple.700}",
		"$description": "Fondo fuerte de la categoría purple, sin significado de estado. El texto encima es text-on-purple. Ej.: avatar",
		"$extensions": { "group": "category" }
	},
	"blue": {
		"$value": "{color.blue.600}",
		"$description": "Fondo fuerte de la categoría blue, sin significado de estado. El texto encima es text-on-blue. Ej.: avatar",
		"$extensions": { "group": "category" }
	},
	"yellow": {
		"$value": "{color.yellow.700}",
		"$description": "Fondo fuerte de la categoría yellow, sin significado de estado. El texto encima es text-on-yellow. Ej.: avatar",
		"$extensions": { "group": "category" }
	},
	"green-subtle": {
		"$value": "{color.green.100}",
		"$description": "Fondo suave de la categoría green, sin significado de estado. Ej.: badge, tag",
		"$extensions": { "group": "category" }
	},
	"orange-subtle": {
		"$value": "{color.orange.100}",
		"$description": "Fondo suave de la categoría orange, sin significado de estado. Ej.: badge, tag",
		"$extensions": { "group": "category" }
	},
	"gray-subtle": {
		"$value": "{color.neutral.100}",
		"$description": "Fondo suave de la categoría gray, sin significado de estado. Ej.: badge, tag",
		"$extensions": { "group": "category" }
	},
	"red-subtle": {
		"$value": "{color.red.100}",
		"$description": "Fondo suave de la categoría red, sin significado de estado. Ej.: badge, tag",
		"$extensions": { "group": "category" }
	},
	"purple-subtle": {
		"$value": "{color.purple.100}",
		"$description": "Fondo suave de la categoría purple, sin significado de estado. Ej.: badge, tag",
		"$extensions": { "group": "category" }
	},
	"blue-subtle": {
		"$value": "{color.blue.100}",
		"$description": "Fondo suave de la categoría blue, sin significado de estado. Ej.: badge, tag",
		"$extensions": { "group": "category" }
	},
	"yellow-subtle": {
		"$value": "{color.yellow.50}",
		"$description": "Fondo suave de la categoría yellow, sin significado de estado. Ej.: badge, tag",
		"$extensions": { "group": "category" }
	}
} };
var border_tokens_default = { border: {
	"$type": "color",
	"subtle": {
		"$value": "{color.neutral.100}",
		"$description": "Contornos sutiles",
		"$extensions": { "group": "base" }
	},
	"default": {
		"$value": "{color.neutral.200}",
		"$description": "Borde por defecto: divisores, contornos y controles en reposo. Ej.: card, campo, botón secondary",
		"$extensions": { "group": "base" }
	},
	"strong": {
		"$value": "{color.neutral.400}",
		"$description": "Contornos con más contraste que border-default",
		"$extensions": { "group": "base" }
	},
	"brand": {
		"$value": "{color.primary.600}",
		"$description": "Contorno con el color de marca. También el hover de un control de marca. Ej.: checkbox, radio button, opción elegida de un segmented button",
		"$extensions": { "group": "brand" }
	},
	"default-hover": {
		"$value": "{color.neutral.400}",
		"$description": "Hover de border-default en algo interactivo. Ej.: campo, botón secondary, card con enlace",
		"$extensions": { "group": "interaction" }
	},
	"success": {
		"$value": "{color.green.500}",
		"$description": "Alerta de éxito con borde",
		"$extensions": { "group": "status" }
	},
	"warning": {
		"$value": "{color.yellow.700}",
		"$description": "Alerta de advertencia con borde",
		"$extensions": { "group": "status" }
	},
	"error": {
		"$value": "{color.red.600}",
		"$description": "Campo con error o alerta de error con borde",
		"$extensions": { "group": "status" }
	},
	"info": {
		"$value": "{color.blue.600}",
		"$description": "Alerta de información con borde",
		"$extensions": { "group": "status" }
	},
	"green": {
		"$value": "{color.green.500}",
		"$description": "Contorno de un elemento de la categoría green, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"orange": {
		"$value": "{color.orange.400}",
		"$description": "Contorno de un elemento de la categoría orange, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"gray": {
		"$value": "{color.neutral.600}",
		"$description": "Contorno de un elemento de la categoría gray, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"red": {
		"$value": "{color.red.600}",
		"$description": "Contorno de un elemento de la categoría red, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"purple": {
		"$value": "{color.purple.700}",
		"$description": "Contorno de un elemento de la categoría purple, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"blue": {
		"$value": "{color.blue.600}",
		"$description": "Contorno de un elemento de la categoría blue, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"yellow": {
		"$value": "{color.yellow.700}",
		"$description": "Contorno de un elemento de la categoría yellow, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"on-color": {
		"$value": "{color.neutral.10}",
		"$description": "Bordes sobre un fondo de color sólido u oscuro. Es claro en los dos temas",
		"$extensions": { "group": "on" }
	}
} };
var chart_tokens_default = { chart: {
	"$type": "color",
	"scale-1": {
		"$value": "{color.blue.300}",
		"$description": "Primer nivel de datos con orden: el que menos destaca sobre el fondo. Lleva su valor escrito al lado, porque no llega a 3:1 de contraste",
		"$extensions": { "group": "scale" }
	},
	"scale-2": {
		"$value": "{color.blue.400}",
		"$description": "Segundo nivel",
		"$extensions": { "group": "scale" }
	},
	"scale-3": {
		"$value": "{color.blue.500}",
		"$description": "Tercer nivel. También el color de un gráfico con una sola serie",
		"$extensions": { "group": "scale" }
	},
	"scale-4": {
		"$value": "{color.blue.600}",
		"$description": "Cuarto nivel",
		"$extensions": { "group": "scale" }
	},
	"scale-5": {
		"$value": "{color.blue.700}",
		"$description": "Quinto nivel",
		"$extensions": { "group": "scale" }
	},
	"scale-6": {
		"$value": "{color.blue.800}",
		"$description": "Sexto nivel: el que más destaca sobre el fondo",
		"$extensions": { "group": "scale" }
	},
	"green": {
		"$value": "{color.green.700}",
		"$description": "Serie green: una categoría sin orden. Barras, líneas y puntos",
		"$extensions": { "group": "series" }
	},
	"purple": {
		"$value": "{color.purple.600}",
		"$description": "Serie purple: una categoría sin orden. Barras, líneas y puntos",
		"$extensions": { "group": "series" }
	},
	"red": {
		"$value": "{color.red.500}",
		"$description": "Serie red: una categoría sin orden. Barras, líneas y puntos",
		"$extensions": { "group": "series" }
	},
	"orange": {
		"$value": "{color.orange.400}",
		"$description": "Serie orange: una categoría sin orden. Barras, líneas y puntos",
		"$extensions": { "group": "series" }
	},
	"blue": {
		"$value": "{color.blue.500}",
		"$description": "Serie blue: una categoría sin orden. Barras, líneas y puntos",
		"$extensions": { "group": "series" }
	},
	"gray": {
		"$value": "{color.neutral.500}",
		"$description": "Lo que sirve de contexto. Ej.: la categoría «Otras», que agrupa las menores",
		"$extensions": { "group": "series" }
	}
} };
var effect_tokens_default = { effect: {
	"$type": "color",
	"focus": {
		"$value": "{color.primary.500}",
		"$description": "Anillo de foco de todo elemento interactivo: 2 px de grosor, por fuera. Si el elemento tiene borde, ocupa su sitio",
		"$extensions": {
			"group": "focus",
			"alpha": "{alpha.80}"
		}
	},
	"shadow-subtle": {
		"$value": "{color.neutral.950}",
		"$description": "Color de sombra sutil. Solo como ingrediente de shadow-*, nunca directo",
		"$extensions": {
			"group": "shadow",
			"alpha": "{alpha.10}"
		}
	},
	"shadow-default": {
		"$value": "{color.neutral.950}",
		"$description": "Color de sombra normal. Solo como ingrediente de shadow-*, nunca directo",
		"$extensions": {
			"group": "shadow",
			"alpha": "{alpha.15}"
		}
	},
	"shadow-strong": {
		"$value": "{color.neutral.950}",
		"$description": "Color de sombra fuerte. Solo como ingrediente de shadow-*, nunca directo",
		"$extensions": {
			"group": "shadow",
			"alpha": "{alpha.25}"
		}
	}
} };
var foreground_tokens_default = { foreground: {
	"$type": "color",
	"default": {
		"$value": "{color.neutral.850}",
		"$description": "Texto e iconos por defecto, también los títulos y los controles neutros",
		"$extensions": { "group": "base" }
	},
	"secondary": {
		"$value": "{color.neutral.700}",
		"$description": "Texto de apoyo, un nivel por debajo de default",
		"$extensions": { "group": "base" }
	},
	"caption": {
		"$value": "{color.neutral.600}",
		"$description": "Captions, helpers y metadatos, y el texto e icono de un control en reposo. Ej.: ítem de navegación, pestaña. El nivel más bajo de lectura",
		"$extensions": { "group": "base" }
	},
	"placeholder": {
		"$value": "{color.neutral.600}",
		"$description": "Placeholder de un campo. Solo sobre bg-surface",
		"$extensions": { "group": "base" }
	},
	"brand": {
		"$value": "{color.primary.600}",
		"$description": "Texto o icono con el color de marca. También el hover de un control",
		"$extensions": { "group": "brand" }
	},
	"caption-selected": {
		"$value": "{color.primary.600}",
		"$description": "Texto e icono de lo seleccionado que en reposo usa text-caption. Ej.: pestaña o ítem de navegación activos",
		"$extensions": { "group": "interaction" }
	},
	"link": {
		"$value": "{color.blue.600}",
		"$description": "Links",
		"$extensions": { "group": "interaction" }
	},
	"destructive": {
		"$value": "{color.red.700}",
		"$description": "Texto e icono de una acción destructiva",
		"$extensions": { "group": "interaction" }
	},
	"disabled": {
		"$value": "{color.neutral.400}",
		"$description": "Texto e icono de un control deshabilitado sin fondo",
		"$extensions": { "group": "interaction" }
	},
	"success": {
		"$value": "{color.green.600}",
		"$description": "Texto o icono de éxito sobre un fondo neutro o sobre bg-success-subtle",
		"$extensions": { "group": "status" }
	},
	"warning": {
		"$value": "{color.yellow.700}",
		"$description": "Texto o icono de advertencia sobre un fondo neutro o sobre bg-warning-subtle",
		"$extensions": { "group": "status" }
	},
	"error": {
		"$value": "{color.red.600}",
		"$description": "Texto o icono de error sobre un fondo neutro o sobre bg-error-subtle",
		"$extensions": { "group": "status" }
	},
	"info": {
		"$value": "{color.blue.600}",
		"$description": "Texto o icono de información sobre un fondo neutro o sobre bg-info-subtle",
		"$extensions": { "group": "status" }
	},
	"green": {
		"$value": "{color.green.600}",
		"$description": "Texto o icono de la categoría green, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"orange": {
		"$value": "{color.orange.600}",
		"$description": "Texto o icono de la categoría orange, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"gray": {
		"$value": "{color.neutral.600}",
		"$description": "Texto o icono de la categoría gray, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"red": {
		"$value": "{color.red.600}",
		"$description": "Texto o icono de la categoría red, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"purple": {
		"$value": "{color.purple.700}",
		"$description": "Texto o icono de la categoría purple, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"blue": {
		"$value": "{color.blue.600}",
		"$description": "Texto o icono de la categoría blue, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"yellow": {
		"$value": "{color.yellow.700}",
		"$description": "Texto o icono de la categoría yellow, sin significado de estado",
		"$extensions": { "group": "category" }
	},
	"on-brand": {
		"$value": "{color.neutral.10}",
		"$description": "Texto o icono sobre bg-brand",
		"$extensions": { "group": "on" }
	},
	"on-green": {
		"$value": "{color.green.50}",
		"$description": "Texto o icono sobre bg-green",
		"$extensions": { "group": "on" }
	},
	"on-orange": {
		"$value": "{color.orange.50}",
		"$description": "Texto o icono sobre bg-orange",
		"$extensions": { "group": "on" }
	},
	"on-gray": {
		"$value": "{color.neutral.50}",
		"$description": "Texto o icono sobre bg-gray",
		"$extensions": { "group": "on" }
	},
	"on-red": {
		"$value": "{color.red.50}",
		"$description": "Texto o icono sobre bg-red",
		"$extensions": { "group": "on" }
	},
	"on-purple": {
		"$value": "{color.purple.50}",
		"$description": "Texto o icono sobre bg-purple",
		"$extensions": { "group": "on" }
	},
	"on-blue": {
		"$value": "{color.blue.50}",
		"$description": "Texto o icono sobre bg-blue",
		"$extensions": { "group": "on" }
	},
	"on-yellow": {
		"$value": "{color.yellow.50}",
		"$description": "Texto o icono sobre bg-yellow",
		"$extensions": { "group": "on" }
	},
	"on-success": {
		"$value": "{color.green.50}",
		"$description": "Texto o icono sobre bg-success",
		"$extensions": { "group": "on" }
	},
	"on-warning": {
		"$value": "{color.yellow.950}",
		"$description": "Texto o icono sobre bg-warning",
		"$extensions": { "group": "on" }
	},
	"on-error": {
		"$value": "{color.red.50}",
		"$description": "Texto o icono sobre bg-error",
		"$extensions": { "group": "on" }
	},
	"on-info": {
		"$value": "{color.blue.50}",
		"$description": "Texto o icono sobre bg-info",
		"$extensions": { "group": "on" }
	},
	"on-disabled": {
		"$value": "{color.neutral.500}",
		"$description": "Texto e icono sobre bg-disabled",
		"$extensions": { "group": "on" }
	}
} };
// src/tokens/descriptions.ts
/** `$description` de cada token de un grupo de los JSON, sin los campos del propio grupo. */
var descriptions = (group) => Object.fromEntries(Object.entries(group).flatMap(([name, token]) => !name.startsWith("$") && token.$description ? [[name, token.$description]] : []));
// src/tokens/color-usage.ts
/**
* Para qué sirve cada token de color: la descripción que lleva en los JSON del tema base.
* Foundations/Colors la muestra junto a su clase, y un test exige que todo token la tenga.
* Clave: nombre del token sin los guiones iniciales.
*/
var COLOR_USAGE = Object.fromEntries(Object.entries({
	...background_tokens_default,
	...foreground_tokens_default,
	...border_tokens_default,
	...chart_tokens_default,
	...effect_tokens_default
}).flatMap(([group, tokens]) => Object.entries(descriptions(tokens)).map(([name, usage]) => [`${group}-${name}`, usage])));
var container_tokens_default = { container: {
	"$type": "dimension",
	"$description": "El ancho máximo del contenido de la página, y el ancho desde el que un contenedor cambia su interior (@sm).",
	"sm": {
		"$value": "{scale.720}",
		"$description": "Contenido enfocado: formularios"
	},
	"md": {
		"$value": "{scale.832}",
		"$description": "Contenido enfocado: menús y tablas de menos de 4 columnas. Pantallas tipo menú que, aunque algunas sean tablas, tienen muchos registros que pueden seguir creciendo"
	},
	"lg": {
		"$value": "{scale.1024}",
		"$description": "Contenido amplio: dashboards, consultas y vistas con datos más densos, sin tablas de 4 o más columnas"
	}
} };
var sizing_tokens_default = { sizing: /* @__PURE__ */ JSON.parse("{\"$type\":\"dimension\",\"$description\":\"El ancho y el alto. El número es px ÷ 4. El grupo dice para qué es: el contenido de la página (content) o los componentes (component). full es una proporción del espacio disponible: 1 es el 100 %.\",\"full\":{\"$type\":\"number\",\"$value\":1,\"$description\":\"Contenido muy amplio: tablas de 4 o más columnas, calendarios. Sin ancho máximo: ocupa todo el ancho disponible\",\"$extensions\":{\"group\":[\"content\",\"component\"]}},\"4\":{\"$value\":\"{scale.16}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"5\":{\"$value\":\"{scale.20}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"6\":{\"$value\":\"{scale.24}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"8\":{\"$value\":\"{scale.32}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"9\":{\"$value\":\"{scale.36}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"10\":{\"$value\":\"{scale.40}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"11\":{\"$value\":\"{scale.44}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"12\":{\"$value\":\"{scale.48}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"14\":{\"$value\":\"{scale.56}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"16\":{\"$value\":\"{scale.64}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"18\":{\"$value\":\"{scale.72}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"20\":{\"$value\":\"{scale.80}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"22\":{\"$value\":\"{scale.88}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"24\":{\"$value\":\"{scale.96}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"26\":{\"$value\":\"{scale.104}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"28\":{\"$value\":\"{scale.112}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"30\":{\"$value\":\"{scale.120}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"32\":{\"$value\":\"{scale.128}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"34\":{\"$value\":\"{scale.136}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"36\":{\"$value\":\"{scale.144}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"38\":{\"$value\":\"{scale.152}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"40\":{\"$value\":\"{scale.160}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"42\":{\"$value\":\"{scale.168}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"44\":{\"$value\":\"{scale.176}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"46\":{\"$value\":\"{scale.184}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"48\":{\"$value\":\"{scale.192}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"50\":{\"$value\":\"{scale.200}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"52\":{\"$value\":\"{scale.208}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"54\":{\"$value\":\"{scale.216}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"56\":{\"$value\":\"{scale.224}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"58\":{\"$value\":\"{scale.232}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"60\":{\"$value\":\"{scale.240}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"62\":{\"$value\":\"{scale.248}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"64\":{\"$value\":\"{scale.256}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"66\":{\"$value\":\"{scale.264}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"68\":{\"$value\":\"{scale.272}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"70\":{\"$value\":\"{scale.280}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"72\":{\"$value\":\"{scale.288}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"74\":{\"$value\":\"{scale.296}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"76\":{\"$value\":\"{scale.304}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"78\":{\"$value\":\"{scale.312}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"80\":{\"$value\":\"{scale.320}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"82\":{\"$value\":\"{scale.328}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"84\":{\"$value\":\"{scale.336}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"86\":{\"$value\":\"{scale.344}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"88\":{\"$value\":\"{scale.352}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"90\":{\"$value\":\"{scale.360}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"92\":{\"$value\":\"{scale.368}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"94\":{\"$value\":\"{scale.376}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"96\":{\"$value\":\"{scale.384}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"98\":{\"$value\":\"{scale.392}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"100\":{\"$value\":\"{scale.400}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"102\":{\"$value\":\"{scale.408}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"104\":{\"$value\":\"{scale.416}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"106\":{\"$value\":\"{scale.424}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"108\":{\"$value\":\"{scale.432}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"110\":{\"$value\":\"{scale.440}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"112\":{\"$value\":\"{scale.448}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"114\":{\"$value\":\"{scale.456}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"116\":{\"$value\":\"{scale.464}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"118\":{\"$value\":\"{scale.472}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"120\":{\"$value\":\"{scale.480}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"122\":{\"$value\":\"{scale.488}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"124\":{\"$value\":\"{scale.496}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"126\":{\"$value\":\"{scale.504}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"128\":{\"$value\":\"{scale.512}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"130\":{\"$value\":\"{scale.520}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"132\":{\"$value\":\"{scale.528}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"134\":{\"$value\":\"{scale.536}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"136\":{\"$value\":\"{scale.544}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"138\":{\"$value\":\"{scale.552}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"140\":{\"$value\":\"{scale.560}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"142\":{\"$value\":\"{scale.568}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"144\":{\"$value\":\"{scale.576}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"146\":{\"$value\":\"{scale.584}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"148\":{\"$value\":\"{scale.592}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"150\":{\"$value\":\"{scale.600}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"152\":{\"$value\":\"{scale.608}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"154\":{\"$value\":\"{scale.616}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"156\":{\"$value\":\"{scale.624}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"158\":{\"$value\":\"{scale.632}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"160\":{\"$value\":\"{scale.640}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"162\":{\"$value\":\"{scale.648}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"164\":{\"$value\":\"{scale.656}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"166\":{\"$value\":\"{scale.664}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"168\":{\"$value\":\"{scale.672}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"170\":{\"$value\":\"{scale.680}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"172\":{\"$value\":\"{scale.688}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"174\":{\"$value\":\"{scale.696}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"176\":{\"$value\":\"{scale.704}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"178\":{\"$value\":\"{scale.712}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"180\":{\"$value\":\"{scale.720}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"182\":{\"$value\":\"{scale.728}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"184\":{\"$value\":\"{scale.736}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"186\":{\"$value\":\"{scale.744}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"188\":{\"$value\":\"{scale.752}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"190\":{\"$value\":\"{scale.760}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"192\":{\"$value\":\"{scale.768}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"194\":{\"$value\":\"{scale.776}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"196\":{\"$value\":\"{scale.784}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"198\":{\"$value\":\"{scale.792}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"200\":{\"$value\":\"{scale.800}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"202\":{\"$value\":\"{scale.808}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"204\":{\"$value\":\"{scale.816}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"206\":{\"$value\":\"{scale.824}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"208\":{\"$value\":\"{scale.832}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"210\":{\"$value\":\"{scale.840}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"212\":{\"$value\":\"{scale.848}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"214\":{\"$value\":\"{scale.856}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"216\":{\"$value\":\"{scale.864}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"218\":{\"$value\":\"{scale.872}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"220\":{\"$value\":\"{scale.880}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"222\":{\"$value\":\"{scale.888}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"224\":{\"$value\":\"{scale.896}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"226\":{\"$value\":\"{scale.904}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"228\":{\"$value\":\"{scale.912}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"230\":{\"$value\":\"{scale.920}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"232\":{\"$value\":\"{scale.928}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"234\":{\"$value\":\"{scale.936}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"236\":{\"$value\":\"{scale.944}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"238\":{\"$value\":\"{scale.952}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"240\":{\"$value\":\"{scale.960}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"242\":{\"$value\":\"{scale.968}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"244\":{\"$value\":\"{scale.976}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"246\":{\"$value\":\"{scale.984}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"248\":{\"$value\":\"{scale.992}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"250\":{\"$value\":\"{scale.1000}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"252\":{\"$value\":\"{scale.1008}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"254\":{\"$value\":\"{scale.1016}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"256\":{\"$value\":\"{scale.1024}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"258\":{\"$value\":\"{scale.1032}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"260\":{\"$value\":\"{scale.1040}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"262\":{\"$value\":\"{scale.1048}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"264\":{\"$value\":\"{scale.1056}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"266\":{\"$value\":\"{scale.1064}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"268\":{\"$value\":\"{scale.1072}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"270\":{\"$value\":\"{scale.1080}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"272\":{\"$value\":\"{scale.1088}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"274\":{\"$value\":\"{scale.1096}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"276\":{\"$value\":\"{scale.1104}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"278\":{\"$value\":\"{scale.1112}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"280\":{\"$value\":\"{scale.1120}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"282\":{\"$value\":\"{scale.1128}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"284\":{\"$value\":\"{scale.1136}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"286\":{\"$value\":\"{scale.1144}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"288\":{\"$value\":\"{scale.1152}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"290\":{\"$value\":\"{scale.1160}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"292\":{\"$value\":\"{scale.1168}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"294\":{\"$value\":\"{scale.1176}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"296\":{\"$value\":\"{scale.1184}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"298\":{\"$value\":\"{scale.1192}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"300\":{\"$value\":\"{scale.1200}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"302\":{\"$value\":\"{scale.1208}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"304\":{\"$value\":\"{scale.1216}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"306\":{\"$value\":\"{scale.1224}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"308\":{\"$value\":\"{scale.1232}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"310\":{\"$value\":\"{scale.1240}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"312\":{\"$value\":\"{scale.1248}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"314\":{\"$value\":\"{scale.1256}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"316\":{\"$value\":\"{scale.1264}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"318\":{\"$value\":\"{scale.1272}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"320\":{\"$value\":\"{scale.1280}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"322\":{\"$value\":\"{scale.1288}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"324\":{\"$value\":\"{scale.1296}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"326\":{\"$value\":\"{scale.1304}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"328\":{\"$value\":\"{scale.1312}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"330\":{\"$value\":\"{scale.1320}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"332\":{\"$value\":\"{scale.1328}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"334\":{\"$value\":\"{scale.1336}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"336\":{\"$value\":\"{scale.1344}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"338\":{\"$value\":\"{scale.1352}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"340\":{\"$value\":\"{scale.1360}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"342\":{\"$value\":\"{scale.1368}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"344\":{\"$value\":\"{scale.1376}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"346\":{\"$value\":\"{scale.1384}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"348\":{\"$value\":\"{scale.1392}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"350\":{\"$value\":\"{scale.1400}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"352\":{\"$value\":\"{scale.1408}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"354\":{\"$value\":\"{scale.1416}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"356\":{\"$value\":\"{scale.1424}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"358\":{\"$value\":\"{scale.1432}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}},\"360\":{\"$value\":\"{scale.1440}\",\"$description\":\"Para componentes\",\"$extensions\":{\"group\":\"component\"}}}") };
// src/tokens/sizing-usage.ts
/** Para qué sirve cada ancho del contenido de la página: `container` y `full`, con la descripción de los JSON. */
var CONTENT_SIZES = {
	...descriptions(container_tokens_default.container),
	full: sizing_tokens_default.sizing.full.$description
};
var typography_tokens_default = {
	font: {
		"$type": "fontFamily",
		"sans": {
			"$value": "{family.manrope}",
			"$description": "Toda la interfaz. Es la fuente por defecto"
		},
		"mono": {
			"$value": "{family.jetbrains-mono}",
			"$description": "Identificadores y códigos donde un carácter mal leído es un error: historia clínica, lote, factura, referencia. Siempre en peso normal"
		}
	},
	tracking: {
		"$type": "dimension",
		"wide": {
			"$value": "{letter-spacing.42}",
			"$description": "Texto en font-semibold: va siempre con él. La letra pequeña y gruesa necesita más espacio que un párrafo"
		}
	},
	text: {
		"$type": "typography",
		"$description": "Los títulos (heading) tienen un solo peso. En los demás (text), es el peso por defecto y se cambia con font-*.",
		"h1": {
			"$value": {
				"fontFamily": "{font.sans}",
				"fontSize": "{font-size.24}",
				"lineHeight": "{line-height.32}",
				"letterSpacing": "{letter-spacing.36}",
				"fontWeight": "{font-weight.extrabold}"
			},
			"$description": "Título de pantalla",
			"$extensions": {
				"group": "heading",
				"textWrap": "balance"
			}
		},
		"h2": {
			"$value": {
				"fontFamily": "{font.sans}",
				"fontSize": "{font-size.20}",
				"lineHeight": "{line-height.28}",
				"letterSpacing": "{letter-spacing.30}",
				"fontWeight": "{font-weight.bold}"
			},
			"$description": "Título de sección",
			"$extensions": {
				"group": "heading",
				"textWrap": "balance"
			}
		},
		"h3": {
			"$value": {
				"fontFamily": "{font.sans}",
				"fontSize": "{font-size.16}",
				"lineHeight": "{line-height.24}",
				"letterSpacing": "{letter-spacing.24}",
				"fontWeight": "{font-weight.bold}"
			},
			"$description": "Título de subsección. Ej.: grupo de campos de un formulario largo",
			"$extensions": {
				"group": "heading",
				"textWrap": "balance"
			}
		},
		"base": {
			"$value": {
				"fontFamily": "{font.sans}",
				"fontSize": "{font-size.16}",
				"lineHeight": "{line-height.24}",
				"letterSpacing": "{letter-spacing.16}",
				"fontWeight": "{font-weight.normal}"
			},
			"$description": "Cuerpo por defecto",
			"$extensions": {
				"group": "text",
				"paragraphSpacing": "{scale.20}",
				"listSpacing": "{scale.8}",
				"textWrap": "pretty"
			}
		},
		"sm": {
			"$value": {
				"fontFamily": "{font.sans}",
				"fontSize": "{font-size.14}",
				"lineHeight": "{line-height.20}",
				"letterSpacing": "{letter-spacing.14}",
				"fontWeight": "{font-weight.normal}"
			},
			"$description": "Interfaz densa: texto de controles y datos en poco espacio. Ej.: tabla, label, campo",
			"$extensions": {
				"group": "text",
				"paragraphSpacing": "{scale.16}",
				"listSpacing": "{scale.8}",
				"textWrap": "pretty"
			}
		},
		"xs": {
			"$value": {
				"fontFamily": "{font.sans}",
				"fontSize": "{font-size.12}",
				"lineHeight": "{line-height.16}",
				"letterSpacing": "{letter-spacing.30}",
				"fontWeight": "{font-weight.medium}"
			},
			"$description": "Captions, helpers y metadatos. Nunca para texto principal",
			"$extensions": {
				"group": "text",
				"paragraphSpacing": "{scale.12}",
				"listSpacing": "{scale.4}",
				"textWrap": "pretty"
			}
		}
	}
};
// src/tokens/type-usage.ts
/**
* Para qué sirve cada estilo de texto: la descripción que lleva en los JSON. Un test exige que todo
* estilo la tenga.
*/
var TYPE_USAGE = descriptions(typography_tokens_default.text);
/**
* Uso propio de una variante de peso, cuando difiere del uso general de su
* tamaño. Clave: `<tamaño>/<peso>`. Sin entrada, la variante hereda el uso del
* tamaño (el peso solo cambia el énfasis).
*/
var TYPE_VARIANT_USAGE = {
	"sm/semibold": "Solo el texto de botones y badges. Siempre con tracking-wide",
	"xs/semibold": "Solo el texto de los badges. Siempre con tracking-wide",
	"sm/bold": "Énfasis y etiqueta que nombra un campo"
};
var breakpoint_tokens_default = { breakpoint: {
	"$type": "dimension",
	"$description": "El ancho de pantalla desde el que cambia el diseño. Lo que no lleva breakpoint vale para todas, también las de menos de 412 px.",
	"sm": {
		"$value": {
			"value": 412,
			"unit": "px"
		},
		"$description": "Teléfono"
	},
	"md": {
		"$value": {
			"value": 744,
			"unit": "px"
		},
		"$description": "Tablet"
	},
	"lg": {
		"$value": {
			"value": 1280,
			"unit": "px"
		},
		"$description": "Portátil"
	},
	"xl": {
		"$value": {
			"value": 1440,
			"unit": "px"
		},
		"$description": "Escritorio. Es el tamaño de referencia: se diseña a este ancho"
	},
	"2xl": {
		"$value": {
			"value": 1920,
			"unit": "px"
		},
		"$description": "Escritorio grande"
	}
} };
var shadow_tokens_default = { shadow: {
	"$type": "shadow",
	"$description": "Niveles de elevación, de menor a mayor. md-left es md proyectada hacia la izquierda.",
	"xs": {
		"$description": "Lo que se distingue dentro de su contenedor, sin flotar. Ej.: el segmento seleccionado de un SegmentedButton",
		"$value": {
			"color": "{effect.shadow-subtle}",
			"offsetX": "{scale.0}",
			"offsetY": "{scale.2}",
			"blur": "{scale.2}",
			"spread": "{scale.0}"
		}
	},
	"sm": {
		"$description": "Lo que se abre pegado al elemento que lo llama. Ej.: dropdown, menú, popover",
		"$value": [{
			"color": "{effect.shadow-subtle}",
			"offsetX": "{scale.0}",
			"offsetY": "{scale.2}",
			"blur": "{scale.4}",
			"spread": {
				"value": -2,
				"unit": "px"
			}
		}, {
			"color": "{effect.shadow-subtle}",
			"offsetX": "{scale.0}",
			"offsetY": "{scale.8}",
			"blur": "{scale.16}",
			"spread": {
				"value": -.25,
				"unit": "rem"
			}
		}]
	},
	"md": {
		"$description": "Lo que aparece suelto sobre la página, sin bloquearla. Ej.: toast",
		"$value": [{
			"color": "{effect.shadow-subtle}",
			"offsetX": "{scale.0}",
			"offsetY": "{scale.4}",
			"blur": "{scale.8}",
			"spread": {
				"value": -2,
				"unit": "px"
			}
		}, {
			"color": "{effect.shadow-default}",
			"offsetX": "{scale.0}",
			"offsetY": "{scale.12}",
			"blur": "{scale.16}",
			"spread": {
				"value": -.25,
				"unit": "rem"
			}
		}]
	},
	"md-left": {
		"$description": "Lo que entra desde el borde derecho: la sombra cae hacia la izquierda, sobre la página. Ej.: sheet",
		"$value": [{
			"color": "{effect.shadow-subtle}",
			"offsetX": {
				"value": -.25,
				"unit": "rem"
			},
			"offsetY": "{scale.0}",
			"blur": "{scale.8}",
			"spread": "{scale.0}"
		}, {
			"color": "{effect.shadow-default}",
			"offsetX": {
				"value": -1,
				"unit": "rem"
			},
			"offsetY": "{scale.0}",
			"blur": "{scale.32}",
			"spread": {
				"value": -.5,
				"unit": "rem"
			}
		}]
	},
	"lg": {
		"$description": "Lo que pasa por encima de todo y pide atención. Ej.: modal, diálogo",
		"$value": [{
			"color": "{effect.shadow-subtle}",
			"offsetX": "{scale.0}",
			"offsetY": "{scale.8}",
			"blur": "{scale.16}",
			"spread": {
				"value": -.25,
				"unit": "rem"
			}
		}, {
			"color": "{effect.shadow-strong}",
			"offsetX": "{scale.0}",
			"offsetY": "{scale.24}",
			"blur": "{scale.48}",
			"spread": {
				"value": -.5,
				"unit": "rem"
			}
		}]
	}
} };
// tokens/semantic/z-index.tokens.json
var z_index_tokens_default = { "z-index": {
	"$type": "number",
	"$description": "Qué queda encima cuando dos elementos flotantes se superponen. Solo importa el orden, no el número: van de 10 en 10 para poder añadir un nivel en medio.",
	"sticky": {
		"$value": 10,
		"$description": "Lo que se queda fijo al desplazar la página. Ej.: la cabecera de la aplicación"
	},
	"overlay": {
		"$value": 20,
		"$description": "Sheet y modal, con el velo que llevan detrás"
	},
	"popover": {
		"$value": 30,
		"$description": "Menú y popover. Van sobre el modal porque se pueden abrir dentro de él"
	},
	"toast": {
		"$value": 40,
		"$description": "Toast. Se ve aunque haya un modal o un menú abierto"
	},
	"tooltip": {
		"$value": 50,
		"$description": "Tooltip. Va sobre todo lo demás, porque puede explicar cualquier elemento"
	}
} };
// src/tokens/resolve-color.ts
var to2 = (n) => Math.round(Math.max(0, Math.min(1, n)) * 255).toString(16).padStart(2, "0");
var toHex = (c) => `#${to2(c.r)}${to2(c.g)}${to2(c.b)}`;
function parseHex(hex) {
	const m = hex.match(/^#([\da-f]{2})([\da-f]{2})([\da-f]{2})([\da-f]{2})?$/i);
	if (!m) throw new Error(`Color no válido: ${hex}`);
	const [r, g, b, a] = m.slice(1).map((n) => n === void 0 ? 1 : parseInt(n, 16) / 255);
	return {
		r,
		g,
		b,
		a
	};
}
/**
* Resuelve el valor de un token semántico a un color concreto en un modo.
* Soporta var(--x) (a primitivos u otros semánticos) y
* color-mix(in srgb, <color> N%, transparent) (N puede ser var(--alpha-N)), que son las únicas formas
* que usa theme.css.
*/
function resolveColor(raw, mode, model) {
	const semantic = new Map(model.tokens.map((t) => [t.cssVar, t]));
	let primitive;
	const resolve = (value, depth = 0) => {
		if (depth > 8) throw new Error(`Referencia circular en ${raw}`);
		const v = value.trim();
		const variable = v.match(/^var\((--[a-z0-9-]+)\)$/);
		if (variable) {
			const name = variable[1];
			if (name.startsWith("--palette-")) {
				const key = name.slice(10);
				const hex = model.palette[key];
				if (!hex) throw new Error(`Primitivo inexistente: ${name}`);
				if (depth === 0) primitive = key;
				return parseHex(hex);
			}
			const token = semantic.get(name);
			if (!token) throw new Error(`Token inexistente: ${name}`);
			return resolve(mode === "light" ? token.light : token.dark, depth + 1);
		}
		const mix = v.replace(/var\(--alpha-(\d+)\)/g, (_, n) => model.alpha[n] ?? `var(--alpha-${n})`).match(/^color-mix\(in srgb, (.+) (\d+(?:\.\d+)?)%, transparent\)$/);
		if (mix) {
			const base = resolve(mix[1], depth + 1);
			return {
				...base,
				a: base.a * (Number(mix[2]) / 100)
			};
		}
		if (v.startsWith("#")) return parseHex(v);
		throw new Error(`Valor de color no soportado: ${v}`);
	};
	const rgba = resolve(raw);
	const hex = toHex(rgba);
	return {
		...rgba,
		hex,
		primitive,
		label: rgba.a < 1 ? `${hex} · ${Math.round(rgba.a * 100)}%` : hex
	};
}
/** El color como se escribe en CSS: `#202226` o `rgb(0 113 75 / 0.2)`. */
function toCss(c) {
	if (c.a >= 1) return toHex(c);
	return `rgb(${[
		c.r,
		c.g,
		c.b
	].map((n) => Math.round(n * 255)).join(" ")} / ${Number(c.a.toFixed(2))})`;
}
var TYPE_VARIANTS = {
	base: [{ weight: "normal" }, { weight: "bold" }],
	sm: [
		{ weight: "normal" },
		{ weight: "semibold" },
		{ weight: "bold" }
	],
	xs: [
		{ weight: "medium" },
		{ weight: "semibold" },
		{ weight: "bold" }
	]
};
// src/mcp/catalog.ts
/**
* Catálogo de tokens para el servidor MCP: cada token con su clase, su uso y,
* si es una medida, su valor en px. Sale de theme.css (vía parseTheme) y de
* las descripciones de los JSON, que ya usa la documentación, así que no puede desviarse.
*
* Los colores no llevan valor: la clase se elige por su función, no por su tono. Quien no puede usar clases,
* como una herramienta de diseño, lo pide aparte (`withValues`).
*/
var GROUPS = [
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
	"z-index"
];
/** Página de la documentación (id de get_doc) con las reglas de cada grupo. */
var GROUP_DOC = {
	background: "foundations-colors",
	foreground: "foundations-colors",
	border: "foundations-colors",
	chart: "foundations-colors",
	effect: "foundations-colors",
	text: "foundations-typography",
	font: "foundations-typography",
	spacing: "foundations-scale-spacing",
	sizing: "foundations-scale-sizing",
	container: "foundations-scale-sizing",
	breakpoint: "foundations-scale-breakpoints",
	radius: "foundations-border-radius",
	"border-width": "foundations-border-width",
	shadow: "foundations-effects-shadows",
	duration: "foundations-effects-motion",
	ease: "foundations-effects-motion",
	opacity: "foundations-effects-opacity",
	"z-index": "foundations-effects-layers"
};
function buildCatalog(model) {
	const px = (value) => {
		if (!value) return void 0;
		const resolved = resolveScale(value, model.scale);
		const n = lengthToPx(resolved);
		return n === void 0 ? resolved : `${Number(n.toFixed(2))}px`;
	};
	const weightName = (value) => value?.match(/--font-weight-([\w-]+)/)?.[1] ?? value;
	const colors = model.tokens.map((t) => ({
		name: t.name,
		group: t.category,
		classes: t.classes,
		usage: COLOR_USAGE[t.name]
	}));
	const text = model.text.map((t) => {
		const parts = [px(t.size), px(t.lineHeight)].filter(Boolean).join(" / ");
		const weight = weightName(t.weight);
		const variants = TYPE_VARIANTS[t.name];
		const variantNote = variants ? ` Pesos permitidos: ${variants.map((v) => {
			const own = TYPE_VARIANT_USAGE[`${t.name}/${v.weight}`];
			return own ? `font-${v.weight} (${own})` : `font-${v.weight}`;
		}).join(", ")}.` : "";
		return {
			name: `text-${t.name}`,
			group: "text",
			classes: [`text-${t.name}`],
			usage: TYPE_USAGE[t.name] ? `${TYPE_USAGE[t.name]}.${variantNote}` : variantNote.trim() || void 0,
			value: weight ? `${parts} · ${weight}` : parts
		};
	});
	const trackingUsage = descriptions(typography_tokens_default.tracking);
	const fonts = [
		...model.fonts.map((f) => ({
			name: `font-${f.name}`,
			group: "font",
			classes: [`font-${f.name}`]
		})),
		...model.weights.map((w) => ({
			name: `font-weight-${w.name}`,
			group: "font",
			classes: [`font-${w.name}`],
			value: w.value
		})),
		...model.tracking.map((t) => ({
			name: `tracking-${t.name}`,
			group: "font",
			classes: [`tracking-${t.name}`],
			usage: trackingUsage[t.name],
			value: px(t.value)
		}))
	];
	const spacing = model.spacing.map((s) => ({
		name: `spacing-${s.name}`,
		group: "spacing",
		classes: [
			"p",
			"m",
			"gap"
		].map((u) => `${u}-${s.name}`),
		value: px(s.value)
	}));
	const sizing = [...model.sizing, {
		name: "full",
		value: "100%"
	}].map((s) => ({
		name: `sizing-${s.name}`,
		group: "sizing",
		classes: [
			"w",
			"h",
			"size",
			"max-w"
		].map((u) => `${u}-${s.name}`),
		usage: s.name === "full" ? CONTENT_SIZES.full : void 0,
		value: px(s.value)
	}));
	const container = model.containers.map((c) => ({
		name: `container-${c.name}`,
		group: "container",
		classes: [`max-w-${c.name}`, `@${c.name}:`],
		usage: CONTENT_SIZES[c.name],
		value: px(c.value)
	}));
	const breakpointUsage = descriptions(breakpoint_tokens_default.breakpoint);
	const breakpoint = model.breakpoints.map((b) => ({
		name: `breakpoint-${b.name}`,
		group: "breakpoint",
		classes: [`${b.name}:`],
		usage: breakpointUsage[b.name],
		value: b.value
	}));
	const borderWidth = model.borderWidths.map((b) => ({
		name: `border-width-${b.name}`,
		group: "border-width",
		classes: [b.name === "1" ? "border" : `border-${b.name}`],
		value: px(b.value)
	}));
	const duration = model.durations.map((d) => ({
		name: `duration-${d.name}`,
		group: "duration",
		classes: [`duration-${d.name}`],
		value: d.value
	}));
	const radius = model.radii.map((r) => ({
		name: `radius-${r.name}`,
		group: "radius",
		classes: [`rounded-${r.name}`],
		value: px(r.value)
	}));
	const shadowUse = descriptions(shadow_tokens_default.shadow);
	const shadow = model.shadows.map((s) => ({
		name: `shadow-${s.name}`,
		group: "shadow",
		classes: [`shadow-${s.name}`],
		usage: shadowUse[s.name]
	}));
	const ease = model.ease.map((e) => ({
		name: `ease-${e.name}`,
		group: "ease",
		classes: [`ease-${e.name}`],
		value: e.value
	}));
	const opacity = model.opacity.map((o) => ({
		name: `opacity-${o.name}`,
		group: "opacity",
		classes: [`opacity-${o.name}`],
		value: model.alpha[o.value.match(/--alpha-(\d+)/)?.[1] ?? ""] ?? o.value
	}));
	const zIndexUsage = descriptions(z_index_tokens_default["z-index"]);
	const zIndex = model.zIndex.map((z) => ({
		name: `z-index-${z.name}`,
		group: "z-index",
		classes: [`z-${z.name}`],
		usage: zIndexUsage[z.name],
		value: z.value
	}));
	return [
		...colors,
		...text,
		...fonts,
		...spacing,
		...sizing,
		...container,
		...breakpoint,
		...radius,
		...borderWidth,
		...shadow,
		...duration,
		...ease,
		...opacity,
		...zIndex
	];
}
/** Los tokens con todo su valor en CSS: los colores y las sombras en cada modo, y los estilos de texto con su interletrado. */
function withValues(catalog, model) {
	const colors = new Map(model.tokens.map((t) => [t.name, t]));
	const shadows = new Map(model.shadows.map((s) => [`shadow-${s.name}`, s.value]));
	const byMode = (value) => `light: ${value("light")} · dark: ${value("dark")}`;
	return catalog.map((e) => {
		const color = colors.get(e.name);
		if (color) return {
			...e,
			value: byMode((mode) => toCss(resolveColor(color[mode], mode, model)))
		};
		const shadow = shadows.get(e.name);
		if (shadow) {
			const css = (mode) => resolveScale(shadow, model.scale).replace(/var\(--effect-[\w-]+\)/g, (v) => toCss(resolveColor(v, mode, model)));
			return {
				...e,
				value: byMode(css)
			};
		}
		const spacing = e.group === "text" && lengthToPx(model.raw.theme[`--${e.name}--letter-spacing`] ?? "");
		if (spacing) return {
			...e,
			value: `${e.value} · interletrado ${Number(spacing.toFixed(2))}px`
		};
		return e;
	});
}
/** Cómo se nombra cada grupo al pedir un estilo en español: «fondo de una card», «padding de 16 px». */
var GROUP_WORDS = {
	background: "fondo color",
	foreground: "texto icono color",
	border: "borde color",
	chart: "grafico color",
	effect: "foco color",
	text: "texto letra tamaño",
	font: "texto letra peso fuente",
	spacing: "padding margin margen gap separacion espacio",
	sizing: "ancho alto tamaño",
	container: "ancho maximo contenedor",
	radius: "radio esquina",
	"border-width": "borde grosor",
	shadow: "sombra",
	duration: "duracion animacion transicion",
	ease: "curva animacion transicion",
	opacity: "opacidad",
	"z-index": "capa"
};
var STOP_WORDS = new Set("a al con de del el en entre la las lo los para por que se sobre su un una unos unas var y the of for in on with".split(" "));
/** Otras formas de pedir lo mismo, con la palabra que llevan los tokens en su nombre o en su uso. */
var SYNONYMS = {
	pagina: "pantalla",
	tarjeta: "card",
	secundario: "secondary",
	primario: "principal brand",
	pequeno: "text-xs text-sm",
	seleccionado: "selected",
	deshabilitado: "disabled",
	presionado: "pressed",
	enlace: "link",
	vinculo: "link",
	borrar: "borra destructive",
	eliminar: "borra destructive",
	delete: "borra destructive",
	peligro: "error destructive",
	danger: "error destructive",
	aviso: "alerta toast",
	notificacion: "alerta toast",
	dialogo: "modal",
	dialog: "modal",
	desplegable: "menu",
	dropdown: "menu",
	etiqueta: "badge tag",
	chip: "badge tag",
	gris: "caption secondary gray",
	muted: "caption secondary",
	cargando: "carga loading",
	row: "fila",
	table: "tabla",
	input: "campo",
	button: "boton",
	page: "pantalla"
};
/** Sin mayúsculas ni tildes, y con la medida pegada a su unidad: «16 px» → «16px». */
var normalize = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/(\d)\s+px\b/g, "$1px");
/** En singular y sin género, para que «seleccionada» encuentre «seleccionado». Un nombre de token se deja igual. */
var stem = (w) => {
	const one = w.length > 4 ? w.replace(/(?<=[^aeiou])es$|s$/, "") : w;
	return /^\p{L}{6,}$/u.test(one) ? one.replace(/[ao]$/, "") : one;
};
var SYNONYM_STEMS = new Map(Object.entries(SYNONYMS).map(([word, same]) => [stem(word), same.split(" ")]));
/** Las palabras que cuentan de una búsqueda, sin plural ni género. `var(--spacing-4)` cuenta como `spacing-4`. */
function searchWords(query = "") {
	const all = normalize(query).split(/[^\p{L}\p{N}./-]+/u).map((w) => w.replace(/^-+/, "")).filter(Boolean);
	const kept = all.filter((w) => !STOP_WORDS.has(w));
	return (kept.length ? kept : all).map(stem);
}
/** Los grupos que nombra una búsqueda: «ancho de un modal» → sizing y container. */
function groupsFor(query) {
	const words = searchWords(query);
	return GROUPS.filter((g) => normalize(GROUP_WORDS[g] ?? "").split(" ").some((name) => words.includes(stem(name))));
}
var searchText = (e) => normalize([
	e.name,
	...e.classes,
	e.value ?? "",
	e.usage ?? "",
	GROUP_WORDS[e.group] ?? ""
].join(" "));
/** Un número va entero: «16px» no es «116px», ni `spacing-4` es `spacing-40`. */
var matcher = (word) => {
	const patterns = [word, ...SYNONYM_STEMS.get(word) ?? []].map((w) => new RegExp(`${/^\d/.test(w) ? "(?<![\\d.])" : ""}${w.replaceAll(".", "\\.")}${/\d$/.test(w) ? "(?!\\d)" : ""}`, "u"));
	return (text) => patterns.some((p) => p.test(text));
};
/** Filtra por grupo y por texto: deja los tokens que tienen todas las palabras en su nombre, clases, valor, uso o grupo. */
function filterCatalog(catalog, group, query) {
	const words = searchWords(query).map(matcher);
	return catalog.filter((e) => (!group || e.group === group) && words.every((matches) => matches(searchText(e))));
}
/**
* Cuando ninguno tiene todas las palabras: los que más tienen, dentro de los grupos que nombra la búsqueda. Las palabras que
* solo nombran un grupo («fondo») no bastan: traerían el grupo entero.
*/
function nearestTokens(catalog, group, query, limit = 10) {
	const groups = group ? [group] : groupsFor(query);
	const names = new Set(Object.values(GROUP_WORDS).flatMap((w) => normalize(w).split(" ").map(stem)));
	const words = searchWords(query).filter((w) => !names.has(w)).map(matcher);
	const scored = catalog.filter((e) => !groups.length || groups.includes(e.group)).map((e) => ({
		e,
		hits: words.filter((matches) => matches(searchText(e))).length
	}));
	const best = Math.max(0, ...scored.map((s) => s.hits));
	return best ? scored.filter((s) => s.hits === best).slice(0, limit).map((s) => s.e) : [];
}
/** Grupos cuyos tokens valen una sola cosa: se pueden crear con su nombre en una herramienta de diseño. */
var NAMED_GROUPS = [
	"background",
	"foreground",
	"border",
	"chart",
	"effect",
	"spacing",
	"radius"
];
/** Una línea por token: clases, valor y uso. Con `names`, también el nombre del token. */
function formatEntry(e, names = false) {
	const classes = e.classes.length ? e.classes.map((c) => `\`${c}\``).join(", ") : `\`${e.name}\` (sin clase)`;
	const value = e.value ? ` · ${e.value}` : "";
	const usage = e.usage ? ` · ${e.usage}` : "";
	return `- ${classes}${names && NAMED_GROUPS.includes(e.group) ? ` · token \`--${e.name}\`` : ""}${value}${usage}`;
}
// src/docs/storybook-id.ts
/**
* Id de una página de Storybook a partir de su título, igual que Storybook:
* minúsculas y todo lo que no es letra o número, a guion.
* `Foundations/Colors` → `foundations-colors`.
*/
var storyId = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// src/mcp/components.ts
/**
* Componentes para el servidor MCP. Los datos están en `lib/components.json`, que
* `npm run build:components` genera desde las stories: un componente nuevo sale solo.
*/
var componentFile = (name) => `src/components/${name}/${name}.mdx`;
function listComponents(root) {
	const file = join(root, "lib", "components.json");
	return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
}
/** Una línea por componente, con el id de su página. */
var formatComponent = (c) => `- \`${c.name}\` · ${c.description} · página: \`${storyId(c.title)}\``;
var cell = (s) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ");
var codeCell = (s) => s ? `\`${cell(s)}\`` : "";
/** La tabla de props, la misma que muestra Storybook. */
function propsTable(c) {
	return [
		"| Prop | Valores | Por defecto | Qué hace |",
		"|---|---|---|---|",
		...c.props.map((p) => `| \`${p.name}\` | ${codeCell(p.type)} | ${cell(p.default)} | ${cell(p.description)} |`)
	].join("\n");
}
var fence = (code) => `\`\`\`tsx\n${code}\n\`\`\``;
var dedent = (code) => {
	const lines = code.replace(/^\n+|\s+$/g, "").split("\n");
	const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
	return lines.map((l) => l.slice(indent)).join("\n");
};
/** El JSX de un ejemplo, sin los paréntesis ni el fragmento que lo envuelven. */
var exampleCode = (raw) => {
	return dedent(raw.trim().replace(/^\(([\s\S]*)\)$/, "$1").replace(/^\s*<>([\s\S]*)<\/>\s*$/, "$1"));
};
/**
* Cambia los bloques de Storybook de la página de un componente por texto: los ejemplos, por su
* código; los controles, por la tabla de props, y los Do/Don't, por su texto y su código.
*/
function componentBlocks(source, component, all) {
	return source.replace(/<Meta\s+of=\{\w+\}\s*\/>/, "").replace(/<\/PageHeader>/, `</PageHeader>\n\nSe importa así:\n\n${fence(`import { ${component.name} } from "humanist/components";`)}`).replace(/<Canvas\s+of=\{\w+\.(\w+)\}\s*\/>/g, (_, story) => component.examples[story] ? fence(component.examples[story]) : "_[Ejemplo interactivo: solo se ve en Storybook.]_").replace(/<Controls\s+of=\{[\w.]+\}\s*\/>/g, () => propsTable(component)).replace(/<DoDont\b([\s\S]*?)\n\/>/g, (_, raw) => ["good", "bad"].flatMap((kind) => {
		const m = raw.match(new RegExp(`${kind}=\\{\\{\\s*example:\\s*([\\s\\S]*?),\\s*text:\\s*"([^"]*)",?\\s*\\}\\}`));
		return m ? [`**${kind === "good" ? "Do" : "Don't"}:** ${m[2]}\n\n${fence(exampleCode(m[1]))}`] : [];
	}).join("\n\n")).replace(/<RelatedComponents\s+names="([^"]*)"\s*\/>/g, (_, names) => names.split(",").flatMap((n) => all.find((c) => c.name === n.trim()) ?? []).map((c) => `- [${c.name}](doc:${storyId(c.title)}): ${c.description}`).join("\n"));
}
// src/docs/accessibility-notes.ts
var ACCESSIBILITY_NOTES = {
	icon: {
		good: {
			shows: "«Influenza» con un icono verde de vacuna aplicada.",
			why: "El icono se distingue del fondo y se sabe que está aplicada."
		},
		bad: {
			shows: "El mismo icono, en un gris casi igual al fondo.",
			why: "El icono casi no se ve, y se pierde el dato."
		}
	},
	color: {
		good: {
			shows: "«Citología» con un badge rojo que dice «Vencida».",
			why: "El texto dice qué pasa, también a quien no distingue el rojo."
		},
		bad: {
			shows: "«Citología» con un punto rojo.",
			why: "El punto solo cambia de color: no se sabe qué significa."
		}
	},
	size: {
		good: {
			shows: "Tres botones de icono con un área de 28 px y separados.",
			why: "Cada botón tiene su propia área: es fácil acertar, también con guantes."
		},
		bad: {
			shows: "Los mismos iconos con un área de 16 px y pegados.",
			why: "Las áreas son pequeñas y se tocan: es fácil pulsar Eliminar al querer editar."
		}
	},
	zoom: {
		good: {
			shows: "Un aviso de alergias con el texto ampliado, en una caja que creció con él.",
			why: "La caja crece con el texto y se lee la alergia completa."
		},
		bad: {
			shows: "El mismo aviso en una caja de alto fijo, que corta la segunda línea.",
			why: "El alto es fijo: al ampliar, parte de la alergia queda cortada."
		}
	},
	headings: {
		good: {
			shows: "h1 «Agenda», h2 «Citas de hoy» y h3 «Mañana».",
			why: "Cada nivel está dentro del anterior: se entiende qué contiene a qué."
		},
		bad: {
			shows: "h1 «Agenda», h4 «Citas de hoy» y h2 «Mañana».",
			why: "Del h1 salta al h4, y «Mañana» parece una sección aparte de las citas."
		}
	},
	name: {
		good: {
			shows: "Un botón con el icono de una papelera. Se oye «Eliminar agenda, botón».",
			why: "Dice qué hace el botón y sobre qué."
		},
		bad: {
			shows: "El mismo botón, sin nombre. Se oye «Botón».",
			why: "Se ve igual, pero quien lo escucha no sabe qué va a pasar."
		}
	},
	alt: {
		good: {
			shows: "Una radiografía. Se oye «Radiografía de tórax, vista frontal».",
			why: "Quien no ve la imagen sabe qué muestra."
		},
		bad: {
			shows: "La misma imagen, sin alt. Se oye «IMG 2043 punto jpg».",
			why: "Sin alt, algunos lectores leen el nombre del archivo."
		}
	},
	decorative: {
		good: {
			shows: "Un icono de calendario junto a la palabra «Agenda». Se oye «Agenda, enlace».",
			why: "El icono está oculto y el nombre se oye una sola vez."
		},
		bad: {
			shows: "El mismo enlace. Se oye «Calendario, Agenda, enlace».",
			why: "El icono también tiene nombre y añade ruido a lo que se escucha."
		}
	},
	motion: {
		good: {
			shows: "Un skeleton de tres líneas, sin franja de brillo.",
			why: "Con movimiento reducido, los bloques se quedan quietos."
		},
		bad: {
			shows: "El mismo skeleton, con la franja de brillo que lo recorre.",
			why: "La franja se sigue moviendo, aunque la persona pidió que no. Aquí está detenida."
		}
	}
};
// src/docs/repo-markdown.ts
/**
* Lo que se muestra de un archivo del repositorio: desde el primer `## ` (el título y la
* intro los pone la página) y sin la sección `## Sin publicar` del CHANGELOG, que solo
* interesa en el repositorio. Al publicar una versión, `/release` le pone su número y sale sola.
*/
var publicSections = (source) => {
	const text = source.replace(/\r\n/g, "\n").replace(/^## Sin publicar\n[\s\S]*?(?=^## |(?![\s\S]))/m, "");
	const start = text.search(/^## /m);
	return start < 0 ? text : text.slice(start);
};
// src/docs/pages.ts
var page = (title, file) => ({
	title,
	file: `src/stories/${file}`
});
var PAGES = [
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
	page("Patterns/Skeleton loading", "patterns/SkeletonLoading.mdx")
];
var component = (group, name) => ({
	title: `Components/${group}/${name}`,
	file: `src/components/${name}/${name}.mdx`
});
/** Las páginas de los componentes, que viven junto a cada uno, por grupos según para qué sirven. Los grupos y sus componentes van en orden alfabético. */
var COMPONENT_PAGES = [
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
	component("Text and icons", "TextMono")
];
var isPattern = (p) => p.title.startsWith("Patterns/");
[
	...PAGES.filter((p) => !isPattern(p)),
	...COMPONENT_PAGES,
	...PAGES.filter(isPattern)
];
/** El nombre que se muestra: la última parte del título (`Colors`). La introducción de una sección lleva el de la sección. */
var pageName = (title) => title.replace(/\/Introduction$/, "").split("/").at(-1);
// src/mcp/docs.ts
/**
* Las páginas de la documentación (src/stories/**\/*.mdx) como Markdown legible
* por un agente: sin imports ni JSX. Incluye las de los componentes, que están junto a cada uno. Las tablas que Storybook genera desde
* theme.css se cambian por una nota que dice qué herramienta da esos datos.
*/
var docId = storyId;
var STORIES_DIR = join("src", "stories");
function listDocs(root) {
	const files = readdirSync(join(root, STORIES_DIR), {
		recursive: true,
		encoding: "utf8"
	}).filter((f) => f.endsWith(".mdx")).map((f) => join(STORIES_DIR, f).replace(/\\/g, "/"));
	const pages = [];
	for (const file of files) {
		const title = readFileSync(join(root, file), "utf8").match(/<Meta\s+title="([^"]+)"/)?.[1];
		if (title) pages.push({
			id: docId(title),
			title,
			file
		});
	}
	for (const component of listComponents(root)) {
		const { name, title } = component;
		pages.push({
			id: docId(title),
			title,
			file: componentFile(name),
			component
		});
	}
	return pages.sort((a, b) => a.title.localeCompare(b.title));
}
function readDoc(root, page) {
	const file = join(root, page.file);
	const raw = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
	return mdxToMarkdown(page.component ? componentBlocks(raw, page.component, listComponents(root)) : raw, (spec) => readFileSync(resolve(dirname(file), spec), "utf8"));
}
var accessibilityNote = (of) => {
	const { good, bad } = ACCESSIBILITY_NOTES[of];
	return `- **Do:** ${good.shows} ${good.why}\n- **Don't:** ${bad.shows} ${bad.why}`;
};
/** Qué herramienta da los datos de cada tabla generada. */
var GENERATED = {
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
	Catalog: () => "_[Buscador de componentes: consúltalos con `list_components`.]_"
};
var tokensNote = (group) => `_[Tabla generada desde \`theme.css\`: consúltala con \`list_tokens\` y \`group: "${group}"\`.]_`;
/** Las secciones de Colors reúnen fondo, texto y borde; `focus` es de un solo grupo. */
var colorsNote = (use = "") => use === "focus" ? tokensNote("effect") : "_[Tabla generada desde `theme.css`: consúltala con `list_tokens` y los grupos `background`, `foreground` y `border`.]_";
var attrs = (raw) => Object.fromEntries([...raw.matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
/** `?path=/docs/foundations-colors--docs` → `doc:foundations-colors` (se lee con get_doc). */
var docLink = (href) => href.replace(/^\?path=\/docs\/([a-z0-9-]+)--docs(#.*)?$/, "doc:$1");
/**
* `readRaw` lee un archivo importado con `?raw` (ruta relativa a la página):
* así `<RepoMarkdown source={x} />` se cambia por el Markdown de ese archivo.
*/
function mdxToMarkdown(source, readRaw) {
	const raws = /* @__PURE__ */ new Map();
	for (const [, name, path] of source.matchAll(/^import (\w+) from "([^"]+)\?raw";/gm)) raws.set(name, path);
	const inserts = [];
	const parts = source.replace(/\r\n/g, "\n").replace(/<RepoMarkdown\s+source=\{(\w+)\}\s*\/>/g, (_, name) => {
		const path = raws.get(name);
		if (!path || !readRaw) return "";
		return `\u0001${inserts.push(publicSections(readRaw(path))) - 1}\u0001`;
	}).split(/(^```[\s\S]*?^```)/m);
	const title = source.match(/<Meta\s+title="([^"]+)"/)?.[1] ?? "";
	return parts.map((part, i) => i % 2 === 1 ? part : convertProse(part, title)).join("").replace(/\u0001(\d+)\u0001/g, (_, n) => inserts[Number(n)]).replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
function convertProse(input, pageTitle) {
	const spans = [];
	let s = input.replace(/`[^`\n]+`/g, (m) => `\u0000${spans.push(m) - 1}\u0000`);
	s = s.replace(/^import .*;\s*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/<Meta\b[^>]*\/>/g, "");
	s = s.replace(/^[ \t]*(?=<[A-Z])/gm, "");
	s = s.replace(/<([A-Z]\w*)\b([^>]*?)\/>/g, (_, name, raw) => {
		const props = attrs(raw);
		if (GENERATED[name]) return GENERATED[name](props);
		if (name === "PageFooter") return relatedList(raw);
		if (name === "TeamMember") return `- ${props.name ?? ""}${props.role ? ` · ${props.role}` : ""}`;
		return "";
	});
	s = s.replace(/<PageHeader\b([^>]*)>([\s\S]*?)<\/PageHeader>/g, (_, raw, inner) => {
		return `# ${attrs(raw).title ?? pageTitle.split("/").at(-1)}\n\n${inner.trim()}`;
	});
	s = s.replace(/<Callout\b([^>]*)>([\s\S]*?)<\/Callout>/g, (_, raw, inner) => {
		const title = attrs(raw).title;
		const body = inlineHtml(inner.replace(/<\/p>/g, "</p>\n")).split("\n").map((l) => l.trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
		return [title ? `**${title}**` : "", body].filter(Boolean).join("\n\n").split("\n").map((l) => l ? `> ${l}` : ">").join("\n");
	});
	s = s.replace(/<SectionCard\b([^>]*)>([\s\S]*?)<\/SectionCard>/g, (_, raw, inner) => {
		const { title = "", href } = attrs(raw);
		return `- **${href ? `[${title}](${docLink(href)})` : title}:** ${inlineHtml(inner).replace(/\s+/g, " ").trim()}`;
	});
	s = s.replace(/<\/?[A-Z]\w*\b[^>]*>/g, "");
	s = inlineHtml(s);
	s = s.replace(/\]\((\?path=\/docs\/[^)]+)\)/g, (_, href) => `](${docLink(href)})`);
	s = s.replace(/^[ \t]+$/gm, "");
	return s.replace(/\u0000(\d+)\u0000/g, (_, n) => spans[Number(n)]);
}
/** El footer: solo las páginas relacionadas, como enlaces que se leen con get_doc. */
function relatedList(raw) {
	const titles = [...(raw.match(/related=\{\[([^\]]*)\]\}/)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
	if (!titles.length) return "";
	return [
		"## Relacionadas",
		"",
		...titles.map((t) => `- [${pageName(t)}](doc:${docId(t)})`)
	].join("\n");
}
/** HTML de prosa a Markdown: code, strong, em, a y párrafos; el resto se quita. */
function inlineHtml(s) {
	return s.replace(/<code>([\s\S]*?)<\/code>/g, "`$1`").replace(/<(strong|b)>([\s\S]*?)<\/\1>/g, "**$2**").replace(/<(em|i)>([\s\S]*?)<\/\1>/g, "_$2_").replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, label) => `[${label}](${docLink(href)})`).replace(/<br\s*\/?>/g, "\n").replace(/<\/p>/g, "\n").replace(/<\/?[a-z][a-z0-9]*\b[^>]*>/g, "");
}
// src/mcp/tools.ts
/**
* Herramientas del servidor MCP. Solo leen: tokens de theme.css, componentes y
* páginas de la documentación, tal como están en la versión instalada del paquete.
*/
var TOOLS = [
	{
		name: "list_tokens",
		description: "Busca tokens de Humanist y devuelve su clase de Tailwind, su uso y, si es una medida, su valor en px. Úsala para elegir la clase de un estilo por su función (fondo de una card, padding de 16 px, capa de un menú). Sin argumentos, lista los grupos.",
		inputSchema: {
			type: "object",
			properties: {
				group: {
					type: "string",
					enum: [...GROUPS],
					description: "Grupo de tokens."
				},
				query: {
					type: "string",
					description: "Qué buscas, en una o varias palabras. Ej.: «card», «fondo de una card», «padding de 16 px»."
				},
				values: {
					type: "boolean",
					description: "Añade el nombre de cada token y el valor de los colores y las sombras en light y dark. Solo para herramientas de diseño que no admiten clases, como Paper; en código usa la clase."
				}
			},
			additionalProperties: false
		}
	},
	{
		name: "list_components",
		description: "Lista los componentes de Humanist con su descripción y el id de su página. Úsala antes de escribir una pantalla, para saber qué existe y qué falta. Las props y los ejemplos de cada uno están en su página: léela con get_doc.",
		inputSchema: {
			type: "object",
			properties: {},
			additionalProperties: false
		}
	},
	{
		name: "list_docs",
		description: "Lista las páginas de la documentación de Humanist con el id que se pasa a get_doc.",
		inputSchema: {
			type: "object",
			properties: {},
			additionalProperties: false
		}
	},
	{
		name: "get_doc",
		description: "Devuelve una página de la documentación en Markdown: reglas de uso, accesibilidad, guías de textos, y las props y ejemplos de cada componente. Los enlaces `doc:<id>` apuntan a otras páginas que también se leen con get_doc.",
		inputSchema: {
			type: "object",
			properties: { id: {
				type: "string",
				description: "Id de la página, de list_docs. Ej.: «foundations-colors»."
			} },
			required: ["id"],
			additionalProperties: false
		}
	},
	{
		name: "check_classes",
		description: "Revisa un fragmento de código y dice qué clases no son de Humanist y cuál usar en su lugar. Úsala con todo el código de interfaz que escribas, antes de entregarlo.",
		inputSchema: {
			type: "object",
			properties: { code: {
				type: "string",
				description: "El código, completo o por partes. Sirve JSX, HTML o una lista de clases."
			} },
			required: ["code"],
			additionalProperties: false
		}
	}
];
var text = (t, isError = false) => ({
	content: [{
		type: "text",
		text: t
	}],
	...isError ? { isError } : {}
});
function callTool(root, name, args = {}) {
	switch (name) {
		case "list_tokens": return listTokens(root, str(args.group), str(args.query), args.values === true);
		case "list_components": return text(`${listComponents(root).map(formatComponent).join("\n")}\n\nSe importan de \`humanist/components\`. Si falta el que necesitas, no lo construyas: para y pregúntale a la persona (ver get_doc «contributing»).`);
		case "list_docs": return text(listDocs(root).map((p) => `- \`${p.id}\` · ${p.title}`).join("\n"));
		case "get_doc": {
			const id = str(args.id);
			const page = listDocs(root).find((p) => p.id === id);
			if (!page) return text(`No existe la página «${id ?? ""}». Usa list_docs para ver los ids.`, true);
			return text(readDoc(root, page));
		}
		case "check_classes": {
			const code = str(args.code);
			if (!code) return text("Falta `code`: pasa el código que quieres revisar.", true);
			return checkClasses(root, [{
				name: "code",
				text: /[<"'`]/.test(code) ? code : `class="${code}"`
			}]).then((found) => text(found.length ? `${found.map((f) => `- Línea ${f.line} · \`${f.className}\` · ${f.use}`).join("\n")}\n\nCorrígelas y vuelve a comprobar.` : "Todas las clases son de Humanist. Comprueba tú que cada una es la adecuada para su función (list_tokens)."));
		}
		default: return text(`Herramienta desconocida: ${name}.`, true);
	}
}
var str = (v) => typeof v === "string" && v.trim() ? v.trim() : void 0;
function listTokens(root, group, query, values = false) {
	if (group && !GROUPS.includes(group)) return text(`Grupo desconocido: «${group}». Grupos: ${GROUPS.join(", ")}.`, true);
	const model = parseTheme(readFileSync(join(root, "src", "styles", "theme.css"), "utf8"));
	const catalog = values ? withValues(buildCatalog(model), model) : buildCatalog(model);
	if (!group && !query) return text(`Grupos de tokens (pasa uno en \`group\`):\n\n${GROUPS.map((g) => `- \`${g}\` · ${catalog.filter((e) => e.group === g).length} tokens · reglas: \`${GROUP_DOC[g]}\``).join("\n")}`);
	const found = filterCatalog(catalog, group, query);
	const named = groupsFor(query);
	const order = [...named, ...GROUPS.filter((g) => !named.includes(g))];
	const sections = (entries) => order.filter((g) => entries.some((e) => e.group === g)).map((g) => `## ${g}\n\nReglas: get_doc \`${GROUP_DOC[g]}\`\n\n${entries.filter((e) => e.group === g).map((e) => formatEntry(e, values)).join("\n")}`).join("\n\n");
	if (!found.length) {
		const near = nearestTokens(catalog, group, query);
		if (near.length) return text(`Ningún token coincide con todo «${query}». Estos coinciden en parte: comprueba en su uso si alguno sirve.\n\n${sections(near)}`);
		const groups = group ? [] : named;
		if (groups.length) return text(`Ningún token nombra «${query}», pero puede haber uno que sirva. Mira estos grupos y sus reglas antes de decir que falta:\n\n` + groups.map((g) => `- \`${g}\` · reglas: \`${GROUP_DOC[g]}\``).join("\n"));
		return text(`Ningún token coincide${group ? ` en \`${group}\`` : ""}${query ? ` con «${query}»` : ""}. Si ninguno sirve, no inventes una clase ni uses un valor suelto: para y pregúntale a la persona (ver get_doc «contributing»).`);
	}
	return text(sections(found));
}
// src/mcp/protocol.ts
/**
* Lo mínimo del Model Context Protocol para un servidor de herramientas por
* stdio: JSON-RPC 2.0 con initialize, ping, tools/list y tools/call. Sin
* dependencias, para que el servidor sea un solo archivo.
*/
var SUPPORTED = [
	"2025-06-18",
	"2025-03-26",
	"2024-11-05"
];
var INSTRUCTIONS = "Humanist es el sistema de diseño de la app: tokens para Tailwind v4 y componentes de React. Antes de escribir una pantalla, mira qué componentes hay con list_components y lee la página de cada uno que uses. Antes de escribir clases de estilo, busca la clase por su función con list_tokens y lee sus reglas con get_doc. Si falta un componente o ningún token sirve, no lo construyas, no inventes clases ni uses valores sueltos: para y pregúntale a la persona (get_doc «contributing»).";
/** Responde a un mensaje. Devuelve null para las notificaciones (sin id), y una promesa si la herramienta tarda (check_classes). */
function handleMessage(info, msg) {
	const isRequest = msg.id !== void 0 && msg.id !== null;
	const ok = (result) => ({
		jsonrpc: "2.0",
		id: msg.id,
		result
	});
	const fail = (code, message) => ({
		jsonrpc: "2.0",
		id: msg.id ?? null,
		error: {
			code,
			message
		}
	});
	if (typeof msg.method !== "string") return isRequest ? fail(-32600, "Invalid Request") : null;
	if (!isRequest) return null;
	switch (msg.method) {
		case "initialize": {
			const asked = msg.params?.protocolVersion;
			return ok({
				protocolVersion: typeof asked === "string" && SUPPORTED.includes(asked) ? asked : SUPPORTED[0],
				capabilities: { tools: {} },
				serverInfo: {
					name: "humanist",
					version: info.version
				},
				instructions: INSTRUCTIONS
			});
		}
		case "ping": return ok({});
		case "tools/list": return ok({ tools: TOOLS });
		case "tools/call": {
			const name = msg.params?.name;
			if (typeof name !== "string") return fail(-32602, "Falta el nombre de la herramienta");
			const args = msg.params?.arguments;
			const failed = (e) => ok({
				content: [{
					type: "text",
					text: `Error: ${e.message}`
				}],
				isError: true
			});
			try {
				const result = callTool(info.root, name, args && typeof args === "object" ? args : {});
				return result instanceof Promise ? result.then(ok, failed) : ok(result);
			} catch (e) {
				return failed(e);
			}
		}
		default: return fail(-32601, `Method not found: ${msg.method}`);
	}
}
/** Procesa una línea de stdio (un mensaje JSON). */
function handleLine(info, line) {
	if (!line.trim()) return null;
	let msg;
	try {
		msg = JSON.parse(line);
	} catch {
		return {
			jsonrpc: "2.0",
			id: null,
			error: {
				code: -32700,
				message: "Parse error"
			}
		};
	}
	if (!msg || typeof msg !== "object" || Array.isArray(msg)) return {
		jsonrpc: "2.0",
		id: null,
		error: {
			code: -32600,
			message: "Invalid Request"
		}
	};
	return handleMessage(info, msg);
}
// src/mcp/server.ts
/**
* Servidor MCP de Humanist por stdio. Se compila a mcp/server.js con
* `npm run build:mcp`; ese archivo es el que se instala con el paquete.
*
* Lee theme.css y las páginas .mdx del propio paquete en cada consulta, así
* que siempre responde con la versión instalada.
*/
var root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
var version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
var rl = createInterface({ input: process.stdin });
var pending = /* @__PURE__ */ new Set();
rl.on("line", (line) => {
	const answer = Promise.resolve(handleLine({
		root,
		version
	}, line)).then((response) => {
		if (response) process.stdout.write(JSON.stringify(response) + "\n");
		pending.delete(answer);
	});
	pending.add(answer);
});
rl.on("close", () => void Promise.all(pending).then(() => process.exit(0)));
export {};
