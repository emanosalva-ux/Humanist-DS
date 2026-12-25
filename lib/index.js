// Generado por `npm run build:components` desde src/components. No lo edites a mano.
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
// src/components/internal/button.ts
/** El contraste alto de Windows quita los fondos: sin borde, el botón parecería un texto suelto. Fuera de ese modo no hace nada. */
var FORCED_BORDER = "forced-colors:border";
var HOVER_ON_PRIMARY = "enabled:hover:bg-primary-hover enabled:active:bg-primary-pressed";
var BUTTON_TYPE_CLASSES = {
	primary: `bg-brand text-on-brand enabled:hover:bg-brand-hover enabled:active:bg-brand-pressed ${FORCED_BORDER}`,
	secondary: `relative text-default after:pointer-events-none after:absolute after:inset-0 after:rounded-sm after:border after:border-default ${HOVER_ON_PRIMARY}`,
	tertiary: `text-default ${HOVER_ON_PRIMARY} ${FORCED_BORDER}`,
	quaternary: `text-caption enabled:active:text-default ${HOVER_ON_PRIMARY} ${FORCED_BORDER}`,
	destructive: `bg-destructive text-destructive enabled:hover:bg-destructive-hover enabled:active:bg-destructive-pressed ${FORCED_BORDER}`
};
var BUTTON_BASE_CLASSES = "inline-flex shrink-0 items-center justify-center rounded-sm transition-colors motion-reduce:transition-none enabled:cursor-pointer disabled:opacity-disabled focus-visible:outline-2 focus-visible:outline-focus";
/** Hueco de 20 px para el icono. Es decorativo: el nombre del botón va aparte. */
var BUTTON_ICON_CLASSES = "inline-flex size-5 shrink-0 [&>svg]:size-full";
// src/components/Button/Button.tsx
var SIZE_CLASSES$3 = {
	sm: "gap-1 px-2 py-1",
	md: "gap-2 px-3 py-2",
	lg: "gap-2 px-5 py-3"
};
/** Ejecuta una acción. */
function Button({ type = "primary", size = "md", htmlType = "button", iconLeft, iconRight, className, children, ...rest }) {
	const classes = [
		BUTTON_BASE_CLASSES,
		SIZE_CLASSES$3[size],
		"text-sm font-semibold tracking-wide whitespace-nowrap",
		BUTTON_TYPE_CLASSES[type],
		className
	];
	return /* @__PURE__ */ jsxs("button", {
		...rest,
		type: htmlType,
		className: classes.filter(Boolean).join(" "),
		children: [
			iconLeft && /* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				className: "inline-flex size-5 shrink-0 [&>svg]:size-full",
				children: iconLeft
			}),
			children,
			iconRight && /* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				className: "inline-flex size-5 shrink-0 [&>svg]:size-full",
				children: iconRight
			})
		]
	});
}
// src/components/internal/foreground.ts
/**
* Colores de texto que aceptan `Text` y `Heading`, con su clase. Un test comprueba
* que son los `foreground` de theme.css, sin los que tienen un uso cerrado:
* `placeholder` (campos), los de interacción (`caption-selected`, `link`, `destructive`,
* `disabled`) y los que van sobre un fondo de color (`on-*`). Ahí se usa `inherit`.
*
* Las clases van escritas enteras: Tailwind no detecta las que se arman por partes.
*/
var FOREGROUND_CLASSES$1 = {
	inherit: "text-inherit",
	default: "text-default",
	secondary: "text-secondary",
	caption: "text-caption",
	brand: "text-brand",
	error: "text-error",
	success: "text-success",
	warning: "text-warning",
	info: "text-info",
	green: "text-green",
	orange: "text-orange",
	gray: "text-gray",
	red: "text-red",
	purple: "text-purple",
	blue: "text-blue",
	yellow: "text-yellow"
};
// src/components/internal/useIsTruncated.ts
/**
* Hay corte si queda oculta al menos media línea. No basta con que sobre 1 px:
* los trazos de una fuente pueden salirse del interlineado sin que falte texto.
*/
function measure(el) {
	return el.scrollHeight - el.clientHeight > parseFloat(getComputedStyle(el).lineHeight) / 2;
}
/**
* Devuelve el texto completo de un elemento mientras `maxLines` lo corta, y
* `undefined` si cabe entero. Vuelve a medir cuando cambian el tamaño del elemento,
* su contenido, la carga de fuentes o `styleKey` (lo que cambia el aspecto del texto).
*/
function useIsTruncated(ref, { enabled, styleKey }) {
	const [fullText, setFullText] = useState();
	useEffect(() => {
		const el = ref.current;
		if (!enabled || !el) return;
		const update = () => setFullText(measure(el) ? el.textContent ?? void 0 : void 0);
		const resize = new ResizeObserver(update);
		resize.observe(el);
		const content = new MutationObserver(update);
		content.observe(el, {
			childList: true,
			characterData: true,
			subtree: true
		});
		document.fonts.addEventListener("loadingdone", update);
		return () => {
			resize.disconnect();
			content.disconnect();
			document.fonts.removeEventListener("loadingdone", update);
		};
	}, [
		ref,
		enabled,
		styleKey
	]);
	return enabled ? fullText : void 0;
}
// src/components/internal/useMaxLines.ts
/**
* Lo que comparten `Text` y `Heading`: corta el texto en `maxLines` líneas y, solo si
* de verdad se corta, pone el texto completo en `title`. Un `title` propio se respeta.
*/
function useMaxLines({ tag, classes, maxLines, ref, className, style, title }) {
	const clamped = maxLines !== void 0 && maxLines >= 1;
	const allClasses = [
		classes,
		clamped && `line-clamp-(--max-lines) ${maxLines === 1 ? "break-all" : "wrap-break-word"}`,
		className
	].filter(Boolean).join(" ");
	const element = useRef(null);
	useImperativeHandle(ref, () => element.current, [tag]);
	const fullText = useIsTruncated(element, {
		enabled: clamped && title === void 0,
		styleKey: `${tag} ${maxLines} ${allClasses}`
	});
	return {
		ref: element,
		className: allClasses,
		style: clamped ? {
			...style,
			"--max-lines": maxLines
		} : style,
		title: title ?? fullText
	};
}
// src/components/Heading/Heading.tsx
var TYPE_CLASSES = {
	h1: "text-h1",
	h2: "text-h2",
	h3: "text-h3"
};
/** Título de pantalla, sección o subsección. */
function Heading({ type = "h2", as: Tag = type, foreground = "default", maxLines, ref, className, style, title, ...rest }) {
	const shared = useMaxLines({
		tag: Tag,
		classes: `${TYPE_CLASSES[type]} text-balance ${FOREGROUND_CLASSES$1[foreground]}`,
		maxLines,
		ref,
		className,
		style,
		title
	});
	return /* @__PURE__ */ jsx(Tag, {
		...rest,
		...shared
	});
}
// src/components/IconButton/IconButton.tsx
var SIZE_CLASSES$2 = {
	sm: "p-1",
	md: "p-2",
	lg: "p-3"
};
/** Ejecuta una acción con solo un icono. */
function IconButton({ icon, type = "primary", size = "md", htmlType = "button", className, ...rest }) {
	const classes = [
		BUTTON_BASE_CLASSES,
		SIZE_CLASSES$2[size],
		BUTTON_TYPE_CLASSES[type],
		className
	];
	return /* @__PURE__ */ jsx("button", {
		...rest,
		type: htmlType,
		className: classes.filter(Boolean).join(" "),
		children: /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: BUTTON_ICON_CLASSES,
			children: icon
		})
	});
}
// src/components/Link/Link.tsx
var FOREGROUND_CLASSES = {
	link: "text-link",
	inherit: "text-inherit"
};
/** Lleva a otra página, a otra parte de la misma o a un sitio externo. */
function Link(props) {
	const { as = "a", external = false, foreground = "link", className, children, ...rest } = props;
	const Tag = as;
	const classes = [
		"rounded-2xs underline focus-visible:outline-2 focus-visible:outline-focus",
		FOREGROUND_CLASSES[foreground],
		className
	];
	return /* @__PURE__ */ jsxs(Tag, {
		...external && {
			target: "_blank",
			rel: "noopener noreferrer"
		},
		...rest,
		className: classes.filter(Boolean).join(" "),
		children: [children, external && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ExternalLink, {
			"aria-hidden": "true",
			className: "ml-1 inline size-4 align-middle"
		}), /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: " (se abre en otra pestaña)"
		})] })]
	});
}
// src/components/Text/Text.tsx
var SIZE_CLASSES$1 = {
	base: "text-base",
	sm: "text-sm",
	xs: "text-xs"
};
var WEIGHT_CLASSES = {
	normal: "font-normal",
	medium: "font-medium",
	semibold: "font-semibold tracking-wide",
	bold: "font-bold"
};
/** Texto de la interfaz con los tamaños, pesos y colores del sistema. */
function Text(props) {
	const { as = "span", size = "base", weight = size === "xs" ? "medium" : "normal", foreground = "default", maxLines, ref, className, style, title, ...rest } = props;
	const Tag = as;
	const shared = useMaxLines({
		tag: as,
		classes: `${SIZE_CLASSES$1[size]} ${WEIGHT_CLASSES[weight]} text-pretty ${FOREGROUND_CLASSES$1[foreground]}`,
		maxLines,
		ref,
		className,
		style,
		title
	});
	return /* @__PURE__ */ jsx(Tag, {
		...rest,
		...shared
	});
}
// src/components/TextMono/TextMono.tsx
var SIZE_CLASSES = {
	base: "text-base",
	sm: "text-sm"
};
/** Identificadores y códigos, en la fuente mono y con peso normal. */
function TextMono(props) {
	const { as = "span", size = "base", foreground = "default", maxLines, ref, className, style, title, ...rest } = props;
	const Tag = as;
	const shared = useMaxLines({
		tag: as,
		classes: `${SIZE_CLASSES[size]} font-normal font-mono ${FOREGROUND_CLASSES$1[foreground]}`,
		maxLines,
		ref,
		className,
		style,
		title
	});
	return /* @__PURE__ */ jsx(Tag, {
		...rest,
		...shared
	});
}
export { Button, Heading, IconButton, Link, Text, TextMono };
