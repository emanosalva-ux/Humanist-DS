#!/usr/bin/env node
// Generado por `npm run build:mcp` desde src/mcp. No lo edites a mano.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
// src/tokens/parse-theme.ts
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
	if ([
		"accent",
		"feedback",
		"action"
	].includes(second)) return second;
	return "base";
}
var NAMESPACES = {
	"background-color": (n) => [`bg-${n}`],
	"text-color": (n) => [`text-${n}`],
	"border-color": (n) => [`border-${n}`, `divide-${n}`],
	"ring-color": (n) => [`ring-${n}`],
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
	let light = {};
	let dark = {};
	let theme = {};
	let inline = {};
	let mobile = {};
	for (const rule of top) {
		const p = norm(rule.prelude);
		if (p === ":root") {
			for (const d of parseDecls(rule.body)) if (d.name.startsWith("--palette-")) palette[d.name.slice(10)] = d.value;
			else if (d.name.startsWith("--scale-")) scale[d.name.slice(8)] = d.value;
			else if (d.name.startsWith("--alpha-")) alpha[d.name.slice(8)] = d.value;
		} else if (p === ":root,[data-theme=\"light\"]") light = toRecord(parseDecls(rule.body));
		else if (p === "[data-theme=\"dark\"]") dark = toRecord(parseDecls(rule.body));
		else if (p === "@theme") theme = {
			...theme,
			...toRecord(parseDecls(rule.body))
		};
		else if (p === "@themeinline") inline = {
			...inline,
			...toRecord(parseDecls(rule.body))
		};
		else if (p.startsWith("@media")) {
			for (const inner of parseRules(rule.body)) if (norm(inner.prelude) === ":root") mobile = {
				...mobile,
				...toRecord(parseDecls(inner.body))
			};
		}
	}
	const classesByTarget = /* @__PURE__ */ new Map();
	for (const [name, value] of Object.entries(inline)) {
		const m = name.match(/^--(background-color|text-color|border-color|ring-color|outline-color|color)-(.+)$/);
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
		weight: theme[`--text-${name}--font-weight`],
		mobile: mobile[`--text-${name}`] || mobile[`--text-${name}--line-height`] ? {
			size: mobile[`--text-${name}`],
			lineHeight: mobile[`--text-${name}--line-height`]
		} : void 0
	}));
	const weights = pick("--font-weight-", theme).map(({ name, value }) => ({
		name,
		value,
		mobile: mobile[`--font-weight-${name}`]
	}));
	const shadows = Object.entries(inline).filter(([n]) => n.startsWith("--shadow-") && !n.includes("*")).map(([n, value]) => ({
		name: n.slice(9),
		value
	}));
	const containers = pick("--container-", theme);
	if (theme["--overlay-max-height"]) containers.push({
		name: "overlay-max-height",
		value: theme["--overlay-max-height"]
	});
	return {
		palette,
		scale,
		alpha,
		spacing: pick("--spacing-", theme),
		tokens,
		text,
		weights,
		radii: pick("--radius-", theme),
		shadows,
		ease: pick("--ease-", theme),
		opacity: pick("--opacity-", theme),
		containers,
		fonts: pick("--font-", theme).filter((f) => !f.name.startsWith("weight-")),
		raw: {
			theme,
			inline,
			mobile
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
// src/tokens/color-usage.ts
/**
* Para qué sirve cada token de color. Foundations/Colors lo muestra junto a su
* clase, y un test exige que todo token de color tenga su uso.
*
* El uso se escribe como regla (cuándo aplica); los componentes, solo como
* ejemplo. Clave: nombre del token sin los guiones iniciales.
*/
var ACCENTS = [
	"primary",
	"green",
	"orange",
	"gray",
	"red",
	"purple",
	"blue",
	"yellow"
];
var FEEDBACK = {
	success: "éxito",
	warning: "advertencia",
	error: "error",
	info: "información"
};
var CHART_SERIES = [
	"green",
	"orange",
	"red",
	"gray",
	"purple",
	"blue"
];
var each = (keys, entry) => Object.fromEntries(keys.map(entry));
var FEEDBACK_KEYS = Object.keys(FEEDBACK);
var COLOR_USAGE = {
	"background-page-1": "Lienzo de la pantalla. Es el fondo por defecto",
	"background-page-2": "Solo el fondo del frame del UI Shell. Encima solo van text-action-default y text-action-primary-hover",
	"background-surface": "Capa de contenido sobre la página. Ej.: card, panel, tabla",
	"background-raised": "Elementos elevados sobre la página. Siempre con una sombra (shadow-sm a shadow-lg), porque tiene el mismo color que page-1. Ej.: menú, popover, modal, toast",
	"background-disabled": "Fondo de un control deshabilitado. El texto encima es text-action-on-disabled",
	"background-overlay": "Velo detrás de modales y drawers",
	"background-loading": "Bloque que ocupa el lugar de un contenido que aún no llega. Sin texto encima. Ej.: skeleton, imagen en carga",
	"background-loading-highlight": "Franja que recorre bg-loading mientras carga. Siempre junto a ella y más clara que ella",
	...each(ACCENTS, (c) => [`background-accent-${c}`, `Fondo suave de la categoría ${c}, sin significado de estado. Ej.: badge, tag, avatar`]),
	...each(ACCENTS, (c) => [`background-accent-${c}-solid`, `Fondo fuerte de la categoría ${c}. El texto encima es text-accent-on-${c}`]),
	...each(FEEDBACK_KEYS, (s) => [`background-feedback-${s}`, `Fondo suave de ${FEEDBACK[s]}. Ej.: alerta, toast, banner`]),
	...each(FEEDBACK_KEYS, (s) => [`background-feedback-${s}-solid`, `Fondo fuerte de ${FEEDBACK[s]}. El texto encima es text-feedback-on-${s}`]),
	"background-action-base-solid": "Fondo de la acción principal (CTA). El texto encima es text-action-on-base",
	"background-action-base-solid-hover": "Hover de la acción principal (CTA)",
	"background-action-primary-hover": "Hover de los controles primary, que no tienen fondo en reposo",
	"background-action-primary-small-hover": "Hover de los controles primary de 24 px o menos de alto o de ancho",
	"background-action-secondary-hover": "Hover de superficies interactivas amplias, que no tienen fondo en reposo. Ej.: botón secondary, fila, ítem de menú",
	"background-action-secondary-small": "Fondo en reposo de los controles secondary de 24 px o menos de alto o de ancho",
	"background-action-secondary-small-hover": "Hover de los controles secondary de 24 px o menos de alto o de ancho",
	"background-action-destructive": "Fondo de una acción que borra o no se puede deshacer",
	"background-action-destructive-hover": "Hover de una acción destructiva",
	"foreground-heading": "Títulos. El nivel más alto de la jerarquía de lectura",
	"foreground-default": "Texto e iconos por defecto",
	"foreground-secondary": "Texto de apoyo, un nivel por debajo de default",
	"foreground-caption": "Captions, helpers y metadatos. El nivel más bajo de lectura",
	"foreground-placeholder": "Placeholder de un campo. Solo sobre bg-surface",
	...each(FEEDBACK_KEYS, (s) => [`foreground-feedback-${s}`, `Texto o icono de ${FEEDBACK[s]} sobre un fondo neutro o suave`]),
	...each(FEEDBACK_KEYS, (s) => [`foreground-feedback-on-${s}`, `Texto o icono sobre bg-feedback-${s}-solid`]),
	...each(ACCENTS, (c) => [`foreground-accent-${c}`, `Texto o icono de la categoría ${c}`]),
	...each(ACCENTS, (c) => [`foreground-accent-on-${c}`, `Texto o icono sobre bg-accent-${c}-solid`]),
	"foreground-action-default": "Texto e icono de un control neutro en reposo",
	"foreground-action-primary": "Texto e icono de un control primary",
	"foreground-action-primary-hover": "Hover del texto e icono de un control primary",
	"foreground-action-on-base": "Texto e icono sobre bg-action-base-solid (la acción principal)",
	"foreground-action-disabled": "Texto e icono de un control deshabilitado sin fondo",
	"foreground-action-on-disabled": "Texto e icono sobre bg-disabled",
	"foreground-action-link": "Links",
	"foreground-action-destructive": "Texto e icono de una acción destructiva",
	"foreground-on-color-default": "Texto principal sobre un fondo de color sólido u oscuro, como bg-action-base-solid. No cambia entre modos. Nunca sobre superficies neutras ni fondos -alpha",
	"foreground-on-color-secondary": "Texto de apoyo sobre un fondo de color sólido u oscuro. No cambia entre modos",
	"foreground-on-color-caption": "Captions sobre un fondo de color sólido u oscuro. No cambia entre modos",
	"border-default": "Divisores y contornos por defecto",
	"border-secondary": "Contornos con más contraste que border-default",
	"border-caption": "Contornos sutiles",
	"border-on-color": "Bordes sobre un fondo de color sólido u oscuro",
	...each(ACCENTS, (c) => [`border-accent-${c}`, `Contorno de un elemento de la categoría ${c}`]),
	"border-feedback-error": "Campo con error o alerta de error con borde",
	"border-feedback-success": "Alerta de éxito con borde",
	"border-action-default": "Borde de un control en reposo. Ej.: campo, checkbox",
	"border-action-secondary": "Borde de un control secondary en reposo",
	"border-action-secondary-hover": "Hover del borde de un control secondary",
	"border-action-primary-hover": "Hover del borde de un control primary",
	"chart-primary": "Serie de marca en reposo",
	...each([
		"1",
		"2",
		"3",
		"4",
		"5",
		"6"
	], (n) => [`chart-primary-${n}`, `Paso ${n} de 6 de la escala secuencial de marca, de claro a oscuro. Para datos ordenados`]),
	"chart-primary-active": "Serie de marca resaltada o seleccionada",
	...each(CHART_SERIES, (c) => [`chart-${c}`, `Serie ${c} en reposo`]),
	...each(CHART_SERIES, (c) => [`chart-${c}-active`, `Serie ${c} resaltada o seleccionada`]),
	"chart-green-alpha": "Relleno translúcido de la serie green. Ej.: área bajo una línea",
	"chart-gray-alpha": "Relleno translúcido de la serie gray. Ej.: área bajo una línea",
	"effect-focus": "Anillo de foco de todo elemento interactivo (ring-focus)",
	"effect-shadow-subtle": "Color de sombra sutil. Solo como ingrediente de shadow-*, nunca directo",
	"effect-shadow-default": "Color de sombra normal. Solo como ingrediente de shadow-*, nunca directo",
	"effect-shadow-strong": "Color de sombra fuerte. Solo como ingrediente de shadow-*, nunca directo"
};
// src/tokens/layout-usage.ts
/**
* Para qué sirve cada token de layout. La documentación lo muestra como una
* columna de la tabla generada, y un test exige que todo token de layout
* tenga su uso (un token sin uso no debería existir).
*
* El uso se escribe como regla (cuándo aplica), no como lista de componentes:
* así sigue siendo válido cuando aparezcan componentes nuevos.
*/
var LAYOUT_USAGE = {
	"content-sm": "Contenido enfocado: formularios",
	"content-md": "Contenido enfocado: menús y tablas de menos de 4 columnas (pantallas tipo menú con muchos registros que pueden seguir creciendo)",
	"content-lg": "Contenido amplio: dashboards, consultas y vistas con datos más densos, sin tablas de 4 o más columnas",
	"content-full": "Contenido muy amplio: tablas de 4 o más columnas, calendarios",
	sidebar: "Columna lateral del marco de la aplicación",
	"sidebar-wide": "Columna lateral cuyo contenido no cabe en sidebar sin truncarse ni partirse en dos líneas (etiquetas largas, filtros, campos de formulario). Por defecto, sidebar",
	"overlay-xs": "Overlay anclado al elemento que lo abre, con contenido breve: opciones, acciones o un dato. No bloquea la página. Ej.: popover, menú",
	"overlay-sm": "Panel pegado a un borde de la pantalla para consultar o editar algo sin salir de la página. Ej.: sheet",
	"overlay-md": "Aviso temporal que no bloquea la página ni exige respuesta, y se cierra solo o con una acción. Ej.: toast",
	"overlay-lg": "Overlay centrado que bloquea la página hasta que se toma una decisión o se termina una tarea. Ej.: modal, diálogo",
	"overlay-max-height": "Alto máximo de cualquier overlay; si el contenido lo supera, el desplazamiento ocurre dentro del overlay"
};
// src/tokens/scales.ts
/** 4px → "1", 2px → "0.5". Clase de Tailwind = px ÷ 4. */
var twSuffix = (px) => String(px / 4);
/** Pasos del espaciado: de 2px a 96px (el 1px es solo para bordes). */
var SPACING_PX = [
	2,
	4,
	8,
	12,
	16,
	20,
	24,
	32,
	36,
	40,
	44,
	48,
	56,
	64,
	72,
	80,
	96
];
function spacingSteps() {
	return SPACING_PX.map((px) => ({
		cls: twSuffix(px),
		px
	}));
}
// src/tokens/type-usage.ts
/**
* Para qué sirve cada estilo de texto. La documentación lo muestra como una
* columna de la tabla generada, y un test exige que todo estilo de texto
* tenga su uso.
*
* El uso se escribe como regla (cuándo aplica); los componentes, solo como
* ejemplo.
*/
var TYPE_USAGE = {
	xs: "Captions, helpers y metadatos. Nunca para texto principal",
	sm: "Interfaz densa: texto de controles y datos en poco espacio. Ej.: tabla, label, campo",
	base: "Cuerpo por defecto",
	lg: "Texto destacado",
	h1: "Título de pantalla",
	h2: "Título de sección",
	h3: "Título de subsección. Ej.: grupo de campos de un formulario largo"
};
/**
* Uso propio de una variante de peso, cuando difiere del uso general de su
* tamaño. Clave: `<tamaño>/<peso>`. Sin entrada, la variante hereda el uso del
* tamaño (el peso solo cambia el énfasis).
*/
var TYPE_VARIANT_USAGE = {
	"sm/semibold": "Texto dentro de un componente: acciones, celdas y estados. Ej.: botón, tabla, badge",
	"sm/bold": "Énfasis dentro de un cuerpo de texto y etiqueta que nombra un campo"
};
var TYPE_VARIANTS = {
	lg: [
		{ weight: "normal" },
		{ weight: "semibold" },
		{ weight: "bold" }
	],
	base: [
		{ weight: "normal" },
		{ weight: "semibold" },
		{ weight: "bold" }
	],
	sm: [
		{ weight: "normal" },
		{ weight: "medium" },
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
* los mapas de uso que ya usa la documentación, así que no puede desviarse.
*
* Los colores no llevan valor: la clase se elige por su función, no por su tono.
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
	"radius",
	"shadow",
	"layout",
	"ease",
	"opacity"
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
	spacing: "foundations-spacing",
	radius: "foundations-radius",
	shadow: "foundations-shadows",
	layout: "foundations-layout",
	ease: "foundations-motion",
	opacity: "foundations-opacity"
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
	const fonts = [...model.fonts.map((f) => ({
		name: `font-${f.name}`,
		group: "font",
		classes: [`font-${f.name}`]
	})), ...model.weights.map((w) => ({
		name: `font-weight-${w.name}`,
		group: "font",
		classes: [`font-${w.name}`],
		value: w.value
	}))];
	const spacing = spacingSteps().map((s) => ({
		name: `spacing-${s.cls}`,
		group: "spacing",
		classes: [
			"p",
			"m",
			"gap",
			"w",
			"h",
			"size"
		].map((u) => `${u}-${s.cls}`),
		value: `${s.px}px`
	}));
	const radius = model.radii.map((r) => ({
		name: `radius-${r.name}`,
		group: "radius",
		classes: [`rounded-${r.name}`],
		value: px(r.value)
	}));
	const shadow = model.shadows.map((s) => ({
		name: `shadow-${s.name}`,
		group: "shadow",
		classes: [`shadow-${s.name}`]
	}));
	const layout = model.containers.map((c) => {
		if (c.name === "overlay-max-height") return {
			name: c.name,
			group: "layout",
			classes: ["max-h-overlay"],
			usage: LAYOUT_USAGE[c.name],
			value: px(c.value)
		};
		const classes = c.name.startsWith("content-") ? [`max-w-${c.name}`] : [`w-${c.name}`, `max-w-${c.name}`];
		return {
			name: `container-${c.name}`,
			group: "layout",
			classes,
			usage: LAYOUT_USAGE[c.name],
			value: px(c.value)
		};
	});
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
	return [
		...colors,
		...text,
		...fonts,
		...spacing,
		...radius,
		...shadow,
		...layout,
		...ease,
		...opacity
	];
}
/** Filtra por grupo y por texto (en nombre, clases y uso, sin distinguir mayúsculas). */
function filterCatalog(catalog, group, query) {
	const q = query?.trim().toLowerCase();
	return catalog.filter((e) => (!group || e.group === group) && (!q || [
		e.name,
		e.usage ?? "",
		...e.classes
	].some((s) => s.toLowerCase().includes(q))));
}
/** Una línea por token: clases, valor y uso. */
function formatEntry(e) {
	return `- ${e.classes.length ? e.classes.map((c) => `\`${c}\``).join(", ") : `\`${e.name}\` (sin clase)`}${e.value ? ` · ${e.value}` : ""}${e.usage ? ` · ${e.usage}` : ""}`;
}
// src/docs/repo-markdown.ts
/** Lo que va desde el primer `## `: el título y la intro del archivo los pone la página. */
var fromFirstSection = (source) => {
	const text = source.replace(/\r\n/g, "\n");
	const start = text.search(/^## /m);
	return start < 0 ? text : text.slice(start);
};
// src/docs/storybook-id.ts
/**
* Id de una página de Storybook a partir de su título, igual que Storybook:
* minúsculas y todo lo que no es letra o número, a guion.
* `Foundations/Colors` → `foundations-colors`.
*/
var storyId = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// src/mcp/docs.ts
/**
* Las páginas de la documentación (src/stories/**\/*.mdx) como Markdown legible
* por un agente: sin imports ni JSX. Las tablas que Storybook genera desde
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
	return pages.sort((a, b) => a.title.localeCompare(b.title));
}
function readDoc(root, page) {
	const file = join(root, page.file);
	return mdxToMarkdown(readFileSync(file, "utf8"), (spec) => readFileSync(resolve(dirname(file), spec), "utf8"));
}
/** Qué herramienta da los datos de cada tabla generada. */
var GENERATED = {
	ColorCategory: (p) => tokensNote(p.category ?? "background"),
	SpacingScale: () => tokensNote("spacing"),
	LayoutScale: () => tokensNote("layout"),
	RadiiScale: () => tokensNote("radius"),
	ShadowScale: () => tokensNote("shadow"),
	EaseScale: () => tokensNote("ease"),
	OpacityScale: () => tokensNote("opacity"),
	TypeStyles: () => tokensNote("text"),
	FontFamilies: () => tokensNote("font"),
	RelatedComponents: (p) => `_[Enlaces a los componentes: ${p.names ?? ""}.]_`,
	Catalog: () => "_[Buscador de componentes generado desde sus stories.]_",
	ContrastSummary: () => "_[Resumen de contraste generado desde `theme.css`; los pares se comprueban en los tests.]_"
};
var tokensNote = (group) => `_[Tabla generada desde \`theme.css\`: consúltala con \`list_tokens\` y \`group: "${group}"\`.]_`;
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
		return `\u0001${inserts.push(fromFirstSection(readRaw(path))) - 1}\u0001`;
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
		...titles.map((t) => `- [${t.split("/").at(-1)}](doc:${docId(t)})`)
	].join("\n");
}
/** HTML de prosa a Markdown: code, strong, em, a y párrafos; el resto se quita. */
function inlineHtml(s) {
	return s.replace(/<code>([\s\S]*?)<\/code>/g, "`$1`").replace(/<(strong|b)>([\s\S]*?)<\/\1>/g, "**$2**").replace(/<(em|i)>([\s\S]*?)<\/\1>/g, "_$2_").replace(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, label) => `[${label}](${docLink(href)})`).replace(/<br\s*\/?>/g, "\n").replace(/<\/p>/g, "\n").replace(/<\/?[a-z][a-z0-9]*\b[^>]*>/g, "");
}
// src/mcp/tools.ts
/**
* Herramientas del servidor MCP. Solo leen: tokens de theme.css y páginas de
* la documentación, tal como están en la versión instalada del paquete.
*/
var TOOLS = [
	{
		name: "list_tokens",
		description: "Busca tokens de Humanist DS y devuelve su clase de Tailwind, su uso y, si es una medida, su valor en px. Úsala para elegir la clase de un estilo por su función (fondo de una card, padding de 16 px, ancho de un modal). Sin argumentos, lista los grupos.",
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
					description: "Texto a buscar en el nombre, la clase o el uso. Ej.: «card», «modal», «error»."
				}
			},
			additionalProperties: false
		}
	},
	{
		name: "list_docs",
		description: "Lista las páginas de la documentación de Humanist DS con el id que se pasa a get_doc.",
		inputSchema: {
			type: "object",
			properties: {},
			additionalProperties: false
		}
	},
	{
		name: "get_doc",
		description: "Devuelve una página de la documentación en Markdown: reglas de uso, accesibilidad y guías de textos. Los enlaces `doc:<id>` apuntan a otras páginas que también se leen con get_doc.",
		inputSchema: {
			type: "object",
			properties: { id: {
				type: "string",
				description: "Id de la página, de list_docs. Ej.: «foundations-colors»."
			} },
			required: ["id"],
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
		case "list_tokens": return listTokens(root, str(args.group), str(args.query));
		case "list_docs": return text(listDocs(root).map((p) => `- \`${p.id}\` · ${p.title}`).join("\n"));
		case "get_doc": {
			const id = str(args.id);
			const page = listDocs(root).find((p) => p.id === id);
			if (!page) return text(`No existe la página «${id ?? ""}». Usa list_docs para ver los ids.`, true);
			return text(readDoc(root, page));
		}
		default: return text(`Herramienta desconocida: ${name}.`, true);
	}
}
var str = (v) => typeof v === "string" && v.trim() ? v.trim() : void 0;
function listTokens(root, group, query) {
	if (group && !GROUPS.includes(group)) return text(`Grupo desconocido: «${group}». Grupos: ${GROUPS.join(", ")}.`, true);
	const catalog = buildCatalog(parseTheme(readFileSync(join(root, "src", "styles", "theme.css"), "utf8")));
	if (!group && !query) return text(`Grupos de tokens (pasa uno en \`group\`):\n\n${GROUPS.map((g) => `- \`${g}\` · ${catalog.filter((e) => e.group === g).length} tokens · reglas: \`${GROUP_DOC[g]}\``).join("\n")}`);
	const found = filterCatalog(catalog, group, query);
	if (!found.length) return text(`Ningún token coincide${group ? ` en \`${group}\`` : ""}${query ? ` con «${query}»` : ""}. Si ninguno sirve, no inventes una clase ni uses un valor suelto: para y pregúntale a la persona (ver get_doc «contributing»).`);
	return text(GROUPS.filter((g) => found.some((e) => e.group === g)).map((g) => {
		const lines = found.filter((e) => e.group === g).map(formatEntry);
		return `## ${g}\n\nReglas: get_doc \`${GROUP_DOC[g]}\`\n\n${lines.join("\n")}`;
	}).join("\n\n"));
}
// src/mcp/protocol.ts
/**
* Lo mínimo del Model Context Protocol para un servidor de herramientas por
* stdio: JSON-RPC 2.0 con initialize, ping, tools/list y tools/call. Sin
* dependencias, para que el paquete siga siendo solo CSS y este archivo.
*/
var SUPPORTED = [
	"2025-06-18",
	"2025-03-26",
	"2024-11-05"
];
var INSTRUCTIONS = "Humanist DS es el sistema de diseño de la app: tokens para Tailwind v4. Antes de escribir clases de estilo, busca la clase por su función con list_tokens y lee sus reglas con get_doc. Si ningún token sirve, no inventes clases ni uses valores sueltos: para y pregúntale a la persona (get_doc «contributing»).";
/** Responde a un mensaje. Devuelve null para las notificaciones (sin id). */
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
					name: "humanist-ds",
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
			try {
				return ok(callTool(info.root, name, args && typeof args === "object" ? args : {}));
			} catch (e) {
				return ok({
					content: [{
						type: "text",
						text: `Error: ${e.message}`
					}],
					isError: true
				});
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
* Servidor MCP de Humanist DS por stdio. Se compila a mcp/server.js con
* `npm run build:mcp`; ese archivo es el que se instala con el paquete.
*
* Lee theme.css y las páginas .mdx del propio paquete en cada consulta, así
* que siempre responde con la versión instalada.
*/
var root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
var version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
var rl = createInterface({ input: process.stdin });
rl.on("line", (line) => {
	const response = handleLine({
		root,
		version
	}, line);
	if (response) process.stdout.write(JSON.stringify(response) + "\n");
});
rl.on("close", () => process.exit(0));
export {};
