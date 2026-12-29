#!/usr/bin/env node
// Generado por `npm run build:mcp` desde src/check. No lo edites a mano.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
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
// src/check/cli.ts
/**
* Comando `humanist-check`: busca en una app las clases que no son de Humanist. Se compila a check/cli.js con
* `npm run build:mcp`. Sale con 1 si encuentra alguna, para que falle en las comprobaciones de un pull request.
*/
var HELP = `Uso: npx humanist-check [carpetas o archivos]

Busca clases que no son de Humanist y dice cuál usar. Sin nada más, revisa src.
Para que no revise una línea, escribe humanist-ignore en un comentario en ella o en la anterior.`;
var FILES = /\.(?:[jt]sx?|mjs|html|vue|svelte|astro|mdx|css|scss)$/;
var SKIP = /^(?:node_modules|dist|build|coverage|\..+)$/;
function filesIn(path) {
	if (statSync(path).isFile()) return [path];
	return readdirSync(path, { withFileTypes: true }).flatMap((e) => {
		if (e.isDirectory()) return SKIP.test(e.name) ? [] : filesIn(join(path, e.name));
		return e.isFile() && FILES.test(e.name) ? [join(path, e.name)] : [];
	});
}
async function main(args) {
	if (args.includes("--help") || args.includes("-h")) {
		console.log(HELP);
		return 0;
	}
	const paths = args.length ? args : ["src"];
	const missing = paths.filter((p) => !existsSync(p));
	if (missing.length) {
		console.error(`No existe: ${missing.join(", ")}\n\n${HELP}`);
		return 2;
	}
	const files = [...new Set(paths.flatMap((p) => filesIn(resolve(p))))];
	const found = await checkClasses(resolve(dirname(fileURLToPath(import.meta.url)), ".."), files.map((f) => ({
		name: relative(process.cwd(), f).replaceAll("\\", "/"),
		text: readFileSync(f, "utf8")
	})));
	if (!found.length) {
		console.log(`Todas las clases son de Humanist (${files.length} archivos).`);
		return 0;
	}
	const place = (f) => `${f.file}:${f.line}`;
	const width = (values) => Math.max(...values.map((v) => v.length));
	const [a, b] = [width(found.map(place)), width(found.map((f) => f.className))];
	for (const f of found) console.log(`${place(f).padEnd(a)}  ${f.className.padEnd(b)}  ${f.use}`);
	console.log(`\n${found.length} ${found.length === 1 ? "clase que no es" : "clases que no son"} de Humanist.`);
	return 1;
}
main(process.argv.slice(2)).then((code) => process.exitCode = code, (e) => {
	console.error(e.message);
	process.exitCode = 2;
});
export {};
