// Generado por `npm run build:components` desde src/. No lo edites a mano.
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Fragment as Fragment$1, cloneElement, createContext, useContext, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpDown, ChevronRight, ChevronsUpDown, ExternalLink, Info, ListFilter, Mic, X } from "lucide-react";
import { copy } from "./copy.js";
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
// src/components/Icon/Icon.tsx
var SIZE_CLASSES$5 = {
	sm: "size-4",
	md: "size-5",
	lg: "size-6"
};
/** Un icono suelto, con los tamaños y los colores del sistema. */
function Icon({ icon, size = "md", foreground = "inherit", "aria-label": label, className, ...rest }) {
	const classes = [
		"inline-flex shrink-0 align-middle [&>svg]:size-full",
		SIZE_CLASSES$5[size],
		FOREGROUND_CLASSES$1[foreground],
		className
	];
	return /* @__PURE__ */ jsx("span", {
		...rest,
		...label ? {
			role: "img",
			"aria-label": label
		} : { "aria-hidden": true },
		className: classes.filter(Boolean).join(" "),
		children: icon
	});
}
// src/components/internal/tooltip.tsx
/** Dentro del `trigger` de un `Tooltip`: ahí no sale otro con el nombre del botón o el texto cortado. */
var InsideTooltip = createContext(false);
/** Al pasar el mouse de largo no se abre, y da tiempo a llevarlo hasta el texto sin que se cierre. */
var HOVER_DELAY$1 = 200;
/** Distancia mínima al borde de la ventana, en px. */
var MARGIN$1 = 8;
/** Separación con el elemento, en px: lo que ocupa la flecha. */
var GAP$1 = 8;
/** Lo más cerca que la flecha puede estar de una esquina, en px. */
var ARROW_INSET = 16;
var ORDER = {
	top: [
		"top",
		"bottom",
		"right",
		"left"
	],
	bottom: [
		"bottom",
		"top",
		"right",
		"left"
	],
	left: [
		"left",
		"right",
		"top",
		"bottom"
	],
	right: [
		"right",
		"left",
		"top",
		"bottom"
	]
};
/** El contorno de la flecha, hacia arriba. El punto 0,0 es el centro de su base, sobre el borde de la caja. */
var ARROW = "M-8.16 0C-7.55 0-6.98-.28-6.6-.75L-1.56-7.05C-.76-8.05.76-8.05 1.56-7.05L6.6-.75C6.98-.28 7.55 0 8.16 0";
/** Hacia dónde gira la flecha según el lado en que queda la caja. */
var ARROW_CLASSES = "absolute origin-top-left overflow-visible group-data-[side=top]/tooltip:rotate-180 group-data-[side=left]/tooltip:rotate-90 group-data-[side=right]/tooltip:-rotate-90";
var clamp$1 = (value, min, max) => Math.max(min, Math.min(value, max));
/** Coloca la caja junto al elemento, en el primer lado donde quepa, con la flecha hacia su centro. */
function place(anchor, box, arrow, placement) {
	const from = anchor.getBoundingClientRect();
	const { clientWidth, clientHeight } = document.documentElement;
	const [width, height] = [box.offsetWidth, box.offsetHeight];
	const free = {
		top: from.top - GAP$1 - MARGIN$1 - height,
		bottom: clientHeight - from.bottom - GAP$1 - MARGIN$1 - height,
		left: from.left - GAP$1 - MARGIN$1 - width,
		right: clientWidth - from.right - GAP$1 - MARGIN$1 - width
	};
	const side = ORDER[placement].find((option) => free[option] >= 0) ?? (free.top > free.bottom ? "top" : "bottom");
	const vertical = side === "top" || side === "bottom";
	const [centerX, centerY] = [from.left + from.width / 2, from.top + from.height / 2];
	const left = vertical ? clamp$1(centerX - width / 2, MARGIN$1, Math.max(MARGIN$1, clientWidth - MARGIN$1 - width)) : side === "left" ? from.left - GAP$1 - width : from.right + GAP$1;
	const top = vertical ? side === "top" ? from.top - GAP$1 - height : from.bottom + GAP$1 : clamp$1(centerY - height / 2, MARGIN$1, Math.max(MARGIN$1, clientHeight - MARGIN$1 - height));
	box.dataset.side = side;
	box.style.left = `${left}px`;
	box.style.top = `${top}px`;
	arrow.style.left = vertical ? `${clamp$1(centerX - left, ARROW_INSET, width - ARROW_INSET)}px` : side === "left" ? "100%" : "0";
	arrow.style.top = vertical ? side === "top" ? "100%" : "0" : `${clamp$1(centerY - top, ARROW_INSET, height - ARROW_INSET)}px`;
}
/** Lo que comparten todos los tooltips: cuándo se abre, dónde se coloca y la caja (`layer`). `on` son sus reacciones a cada evento. */
function useTooltip(anchor, { text, title, placement = "top" }) {
	const [open, setOpen] = useState(false);
	const box = useRef(null);
	const arrow = useRef(null);
	const timer = useRef(void 0);
	const touch = useRef(false);
	const byKeyboard = useRef(false);
	/** Abre o cierra; otra llamada anula la que esté esperando. */
	const change = (next, delay = 0) => {
		clearTimeout(timer.current);
		if (delay) timer.current = setTimeout(() => setOpen(next), delay);
		else setOpen(next);
	};
	const on = {
		enter: (pointerType) => {
			if (pointerType !== "touch") change(true, HOVER_DELAY$1);
		},
		leave: (pointerType) => {
			if (pointerType !== "touch" && !byKeyboard.current) change(false, HOVER_DELAY$1);
		},
		down: (pointerType) => {
			touch.current = pointerType === "touch";
		},
		focus: (element) => {
			byKeyboard.current = element.matches(":focus-visible");
			if (byKeyboard.current) change(true);
		},
		blur: () => {
			byKeyboard.current = false;
			change(false);
		},
		click: () => {
			change(touch.current ? !open : true);
			touch.current = false;
		},
		close: () => change(false)
	};
	useEffect(() => () => clearTimeout(timer.current), []);
	useLayoutEffect(() => {
		if (!open) return;
		const update = () => anchor.current && box.current && arrow.current && place(anchor.current, box.current, arrow.current, placement);
		update();
		const resize = new ResizeObserver(update);
		if (anchor.current) resize.observe(anchor.current);
		if (box.current) resize.observe(box.current);
		window.addEventListener("resize", update);
		window.addEventListener("scroll", update, true);
		return () => {
			resize.disconnect();
			window.removeEventListener("resize", update);
			window.removeEventListener("scroll", update, true);
		};
	}, [
		open,
		placement,
		text,
		title
	]);
	useEffect(() => {
		if (!open) return;
		const close = () => {
			clearTimeout(timer.current);
			setOpen(false);
		};
		const onKeyDown = (event) => {
			if (event.key !== "Escape") return;
			event.stopPropagation();
			close();
		};
		const onPointerDown = (event) => {
			const target = event.target;
			if (!anchor.current?.contains(target) && !box.current?.contains(target)) close();
		};
		document.addEventListener("keydown", onKeyDown, true);
		document.addEventListener("pointerdown", onPointerDown, true);
		return () => {
			document.removeEventListener("keydown", onKeyDown, true);
			document.removeEventListener("pointerdown", onPointerDown, true);
		};
	}, [open]);
	return {
		on,
		layer: open && createPortal(/* @__PURE__ */ jsxs("div", {
			ref: box,
			"aria-hidden": "true",
			onClick: (event) => event.stopPropagation(),
			onPointerEnter: () => change(true),
			onPointerLeave: (event) => on.leave(event.pointerType),
			className: "group/tooltip fixed z-tooltip flex w-max max-w-70 flex-col gap-1 rounded-sm p-2 text-left shadow-sm transition-opacity starting:opacity-0 motion-reduce:transition-none",
			children: [
				/* @__PURE__ */ jsx("span", { className: "absolute inset-0 rounded-sm border border-subtle bg-raised" }),
				/* @__PURE__ */ jsx("svg", {
					ref: arrow,
					width: "1",
					height: "1",
					className: ARROW_CLASSES,
					children: /* @__PURE__ */ jsxs("g", {
						transform: "translate(0 .5)",
						children: [/* @__PURE__ */ jsx("path", {
							d: `${ARROW}V1H-8.16Z`,
							style: { fill: "var(--background-raised)" }
						}), /* @__PURE__ */ jsx("path", {
							d: ARROW,
							fill: "none",
							style: { stroke: "var(--border-subtle)" }
						})]
					})
				}),
				title && /* @__PURE__ */ jsx("p", {
					className: "relative text-xs font-bold text-pretty wrap-break-word text-secondary",
					children: title
				}),
				/* @__PURE__ */ jsx("p", {
					className: "relative text-sm font-normal text-pretty wrap-break-word text-default",
					children: text
				})
			]
		}), document.body)
	};
}
/** Lo que ya responde al teclado o al clic. Una etiqueta cuenta: pulsarla lleva a su campo. */
var INTERACTIVE = "a[href], button, input, select, textarea, summary, label, [tabindex]:not([tabindex='-1'])";
/**
* El tooltip que un componente muestra solo: el nombre de un `IconButton` o un texto cortado. No se añade a lo que dice el lector de
* pantalla, porque ya lo lee.
*
* Si el elemento es interactivo o está dentro de uno, sale con el foco de ese, y pulsarlo lo cierra: el clic es para su acción.
* Si no, `focusable` dice que el elemento tiene que recibir el foco por sí mismo.
*/
function useAutoTooltip(element, text, focusFrom) {
	const active = !useContext(InsideTooltip) && !!text;
	const [focusable, setFocusable] = useState(false);
	const { on, layer } = useTooltip(element, { text: text ?? "" });
	const latest = useRef(on);
	useLayoutEffect(() => {
		latest.current = on;
	});
	useEffect(() => {
		const node = element.current;
		if (!active || !node) return;
		const host = node.matches("button, label") ? node : node.parentElement?.closest(INTERACTIVE);
		const focused = focusFrom?.current ?? host ?? node;
		const clicked = host ?? node;
		setFocusable(focused === node && !host);
		const expanded = () => host?.getAttribute("aria-expanded") === "true";
		const listeners = new AbortController();
		const { signal } = listeners;
		node.addEventListener("pointerenter", (event) => !expanded() && latest.current.enter(event.pointerType), { signal });
		node.addEventListener("pointerleave", (event) => latest.current.leave(event.pointerType), { signal });
		clicked.addEventListener("pointerdown", (event) => latest.current.down(event.pointerType), { signal });
		clicked.addEventListener("click", () => host ? latest.current.close() : latest.current.click(), { signal });
		focused.addEventListener("focus", () => !expanded() && latest.current.focus(focused), { signal });
		focused.addEventListener("blur", () => latest.current.blur(), { signal });
		return () => {
			listeners.abort();
			latest.current.close();
			setFocusable(false);
		};
	}, [
		active,
		element,
		focusFrom
	]);
	return {
		focusable: active && focusable,
		tooltip: active && layer
	};
}
// src/components/internal/useIsTruncated.ts
/**
* Hay corte si queda oculta al menos media línea. No basta con que sobre 1 px:
* los trazos de una fuente pueden salirse del interlineado sin que falte texto.
* Un texto que no salta de línea (`truncate`) se corta a lo ancho.
*/
function measure(el) {
	const { lineHeight, whiteSpace } = getComputedStyle(el);
	if (whiteSpace === "nowrap") return el.scrollWidth > el.clientWidth;
	return el.scrollHeight - el.clientHeight > parseFloat(lineHeight) / 2;
}
/**
* Devuelve el texto completo de un elemento mientras `maxLines` o `truncate` lo cortan, y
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
// src/components/internal/BadgeText.tsx
var SIZE_CLASSES$4 = {
	sm: "text-xs font-semibold tracking-wide",
	md: "text-sm font-semibold tracking-wide"
};
/**
* El texto de `Badge` y `BadgeFilter`: una línea que, si no cabe, se corta con «…» y se ve entera en un tooltip. Entonces recibe el
* foco, y el anillo lo dibuja el badge. `focusFrom`: un botón del propio badge cuyo foco también lo muestra.
*/
function BadgeText({ size, id, focusFrom, children }) {
	const ref = useRef(null);
	const { focusable, tooltip } = useAutoTooltip(ref, useIsTruncated(ref, {
		enabled: true,
		styleKey: size
	}), focusFrom);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
		ref,
		id,
		tabIndex: focusable ? 0 : void 0,
		className: `truncate outline-none ${SIZE_CLASSES$4[size]}`,
		children
	}), tooltip] });
}
// src/components/Badge/Badge.tsx
var COLOR_CLASSES = {
	gray: "bg-gray-subtle text-gray",
	blue: "bg-blue-subtle text-blue",
	purple: "bg-purple-subtle text-purple",
	green: "bg-green-subtle text-green",
	yellow: "bg-yellow-subtle text-yellow",
	orange: "bg-orange-subtle text-orange",
	red: "bg-red-subtle text-red"
};
var OUTLINE_CLASSES = "relative -outline-offset-1 rounded-sm text-caption has-focus-visible:after:border-transparent after:pointer-events-none after:absolute after:inset-0 after:rounded-sm after:border after:border-default";
/** Marca el estado, la categoría o un dato corto de un registro. */
function Badge({ children, type = "filled", color = "gray", size = "sm", iconLeft, iconRight, className, ...rest }) {
	const classes = [
		"inline-flex max-w-full items-center gap-1 px-2 py-1 align-middle has-focus-visible:outline-2 has-focus-visible:outline-focus",
		type === "outline" ? OUTLINE_CLASSES : `rounded-lg forced-colors:border ${COLOR_CLASSES[color]}`,
		className
	];
	return /* @__PURE__ */ jsxs("span", {
		...rest,
		className: classes.filter(Boolean).join(" "),
		children: [
			iconLeft && /* @__PURE__ */ jsx(Icon, {
				icon: iconLeft,
				size: "sm"
			}),
			/* @__PURE__ */ jsx(BadgeText, {
				size,
				children
			}),
			iconRight && /* @__PURE__ */ jsx(Icon, {
				icon: iconRight,
				size: "sm"
			})
		]
	});
}
// src/components/BadgeFilter/BadgeFilter.tsx
var ICONS = {
	filter: /* @__PURE__ */ jsx(ListFilter, {}),
	sort: /* @__PURE__ */ jsx(ArrowUpDown, {})
};
/** Muestra un filtro o un orden aplicado, con una × para quitarlo. */
function BadgeFilter({ children, type = "filter", onRemove, removeLabel = copy.action.remove, className, ...rest }) {
	const id = useId();
	const button = useRef(null);
	const classes = [
		"relative inline-flex max-w-full items-center rounded-lg bg-gray-subtle py-1 pr-1 pl-2 align-middle text-gray",
		"after:pointer-events-none after:absolute after:inset-0 after:rounded-lg after:border after:border-default",
		"-outline-offset-1 has-focus-visible:outline-2 has-focus-visible:outline-focus has-focus-visible:after:border-transparent",
		className
	];
	return /* @__PURE__ */ jsxs("span", {
		...rest,
		className: classes.filter(Boolean).join(" "),
		children: [
			/* @__PURE__ */ jsx(Icon, {
				icon: ICONS[type],
				size: "sm",
				className: "mr-1"
			}),
			/* @__PURE__ */ jsx(BadgeText, {
				size: "md",
				id: `${id}-text`,
				focusFrom: button,
				children
			}),
			/* @__PURE__ */ jsx("button", {
				ref: button,
				type: "button",
				id: `${id}-remove`,
				"aria-label": removeLabel,
				"aria-labelledby": `${id}-remove ${id}-text`,
				onClick: () => onRemove(),
				className: "-my-1 inline-flex shrink-0 cursor-pointer p-1 outline-none",
				children: /* @__PURE__ */ jsx(Icon, {
					icon: /* @__PURE__ */ jsx(X, {}),
					size: "sm"
				})
			})
		]
	});
}
// src/components/internal/button.ts
/** El contraste alto de Windows quita los fondos: sin borde, el botón parecería un texto suelto. Fuera de ese modo no hace nada. */
var FORCED_BORDER = "forced-colors:border";
var HOVER_ON_PRIMARY = "enabled:hover:bg-primary-hover enabled:active:bg-primary-pressed";
var BUTTON_TYPE_CLASSES = {
	primary: `bg-brand text-on-brand enabled:hover:bg-brand-hover enabled:active:bg-brand-pressed ${FORCED_BORDER}`,
	secondary: `relative -outline-offset-1 text-default after:pointer-events-none after:absolute after:inset-0 after:rounded-sm after:border after:border-default focus-visible:after:border-transparent ${HOVER_ON_PRIMARY}`,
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
// src/components/internal/hotkey.ts
/** Los atajos se escriben como en Guides/Hotkeys: `Shift+A`, `Ctrl+Enter`. En Mac, `Ctrl` es `⌘`. */
var isMac = () => typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform);
var parts = (hotkey) => hotkey.split("+").map((p) => p.trim());
/** Como se muestra: `⌘+Enter` en Mac. */
var hotkeyText = (hotkey, mac = isMac()) => parts(hotkey).map((p) => mac && p === "Ctrl" ? "⌘" : p).join("+");
/** Como lo pide `aria-keyshortcuts`: `Control+Enter`, `Meta+Enter`. */
var hotkeyAria = (hotkey, mac = isMac()) => parts(hotkey).map((p) => p === "Ctrl" ? mac ? "Meta" : "Control" : p === "Esc" ? "Escape" : p).join("+");
/** Si la tecla pulsada es la de un `aria-keyshortcuts`. */
function matchesHotkey(aria, event) {
	const keys = aria.split("+");
	const key = keys.pop();
	return event.key.toLowerCase() === key.toLowerCase() && event.shiftKey === keys.includes("Shift") && event.ctrlKey === keys.includes("Control") && event.metaKey === keys.includes("Meta") && event.altKey === keys.includes("Alt");
}
// src/components/internal/menu.ts
/** El aspecto de una lista que se despliega: la caja y sus opciones. Lo usa `ContextualMenu`, y lo usará `Select`. */
/** La caja que se coloca. Aparece con un fundido, y se cierra al momento. */
var MENU_POSITION_CLASSES = "fixed z-popover flex w-max min-w-60 max-w-80 flex-col transition-opacity starting:opacity-0 motion-reduce:transition-none";
var MENU_BOX_CLASSES = "[&>hr]:my-1 [&>hr]:border-subtle group/menu flex max-h-208 min-h-0 flex-col overflow-y-auto overscroll-contain rounded-md border border-subtle bg-raised p-1 shadow-sm outline-none";
/** Cada opción. `aria-expanded`: la que tiene su submenú abierto sigue marcada. */
var MENU_ITEM_CLASSES = "group/item flex w-full shrink-0 items-start gap-2 rounded-sm px-3 py-2 text-left text-sm font-normal no-underline transition-colors motion-reduce:transition-none not-disabled:cursor-pointer not-disabled:hover:bg-primary-hover aria-expanded:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-disabled focus-visible:outline-2 focus-visible:outline-focus";
/** El rojo no contrasta bastante sobre el fondo de pressed: esa opción se queda con el de hover. */
var MENU_ITEM_TYPE_CLASSES = {
	option: "text-default not-disabled:active:bg-primary-pressed",
	destructive: "text-destructive"
};
/** Hueco de 20 px para el icono. */
var MENU_ICON_CLASSES = "inline-flex size-5 shrink-0 [&>svg]:size-full";
/** El hueco de una opción sin icono: solo ocupa sitio si otra del mismo menú tiene uno. */
var MENU_INDENT_CLASSES = "hidden size-5 shrink-0 group-has-[[data-icon]]/menu:block";
// src/components/internal/useFloating.ts
/** Distancia mínima al borde de la ventana, en px. */
var MARGIN = 8;
/** Separación con el elemento que la abre o, si va al lado, con el menú donde está ese elemento, en px. */
var GAP = 4;
var clamp = (value, min, max) => Math.max(min, Math.min(value, max));
/**
* Coloca una capa flotante junto al elemento que la abre, sin que se salga de la ventana, y la mueve con él.
* `box` es la caja con `position: fixed`; `scroller`, lo que se desplaza dentro si no cabe entero.
*/
function useFloating(anchor, box, scroller, { placement, align = "start" }) {
	useLayoutEffect(() => {
		const update = () => {
			const [a, el, inner] = [
				anchor.current,
				box.current,
				scroller.current
			];
			if (!a || !el || !inner) return;
			const from = a.getBoundingClientRect();
			const { clientWidth, clientHeight } = document.documentElement;
			const width = el.offsetWidth;
			const height = Math.min(inner.scrollHeight + inner.offsetHeight - inner.clientHeight, parseFloat(getComputedStyle(inner).maxHeight) || 1e400);
			const room = clientHeight - 16;
			const maxLeft = clientWidth - MARGIN - width;
			let left;
			let top;
			let maxHeight = room;
			let under = placement === "bottom";
			if (placement === "side") {
				const menu = (a.closest("[data-menu-root]") ?? a).getBoundingClientRect();
				const right = menu.right + GAP;
				const before = menu.left - GAP - width;
				left = right <= maxLeft ? right : before;
				under = left < MARGIN;
				top = clamp(from.top - (inner.offsetHeight - inner.clientHeight) / 2 - parseFloat(getComputedStyle(inner).paddingTop), MARGIN, Math.max(MARGIN, clientHeight - MARGIN - height));
			} else {
				left = align === "start" ? from.left : from.right - width;
				top = 0;
			}
			if (under) {
				const below = clientHeight - MARGIN - from.bottom - GAP;
				const above = from.top - GAP - MARGIN;
				const down = height <= below || below >= above;
				maxHeight = down ? below : above;
				top = down ? from.bottom + GAP : from.top - GAP - Math.min(height, above);
				if (placement === "side") left = from.left + MARGIN;
			}
			el.style.left = `${clamp(left, MARGIN, Math.max(MARGIN, maxLeft))}px`;
			el.style.top = `${top}px`;
			el.style.maxHeight = `${maxHeight}px`;
		};
		update();
		const resize = new ResizeObserver(update);
		if (anchor.current) resize.observe(anchor.current);
		if (box.current) resize.observe(box.current);
		const onScroll = (event) => !box.current?.contains(event.target) && update();
		window.addEventListener("resize", update);
		window.addEventListener("scroll", onScroll, true);
		return () => {
			resize.disconnect();
			window.removeEventListener("resize", update);
			window.removeEventListener("scroll", onScroll, true);
		};
	}, [
		anchor,
		box,
		scroller,
		placement,
		align
	]);
}
// src/components/internal/MenuList.tsx
/** Al mover el mouse hacia un submenú se pasa por otras opciones: esperar un poco evita que se cierre por el camino. */
var HOVER_DELAY = 200;
var MenuContext = createContext(null);
function useMenu(name) {
	const menu = useContext(MenuContext);
	if (!menu) throw new Error(`${name} va dentro de un ContextualMenu`);
	return menu;
}
/** Las opciones de un menú que se pueden elegir, sin las de sus submenús, que se montan aparte. */
var itemsOf = (menu) => [...menu.querySelectorAll("[role=\"menuitem\"]:not(:disabled)")];
/** Sin mayúsculas ni tildes, para buscar por la primera letra. */
var fold = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
/** El submenú abierto en un menú y las esperas del mouse. */
function useMenuState(root, close, list) {
	const timer = useRef(void 0);
	const [openSub, setOpenSubState] = useState(null);
	const current = useRef(null);
	useEffect(() => () => clearTimeout(timer.current), []);
	return useMemo(() => {
		const keepSub = () => clearTimeout(timer.current);
		const setOpenSub = (next) => {
			keepSub();
			if (current.current && current.current !== next && document.getElementById(current.current)?.contains(document.activeElement)) list.current?.focus({ preventScroll: true });
			current.current = next;
			setOpenSubState(next);
		};
		const scheduleSub = (next) => {
			keepSub();
			timer.current = setTimeout(() => setOpenSub(next), HOVER_DELAY);
		};
		return {
			root,
			close,
			openSub,
			setOpenSub,
			scheduleSub,
			keepSub
		};
	}, [
		root,
		close,
		openSub,
		list
	]);
}
/** La caja del menú, o de un submenú: posición, teclado y submenú abierto. */
function MenuList({ id, root, anchor, labelledBy, startAt, onEscape, close, isSub, children, onPointerEnter, ...floating }) {
	const box = useRef(null);
	const list = useRef(null);
	useFloating(anchor, box, list, floating);
	useLayoutEffect(() => {
		if (!startAt) return;
		const items = itemsOf(list.current);
		((startAt === "menu" ? list.current : startAt === "first" ? items[0] : items.at(-1)) ?? list.current).focus({ preventScroll: startAt === "menu" });
	}, [startAt]);
	const context = useMenuState(root, close, list);
	const onKeyDown = (event) => {
		event.stopPropagation();
		const items = itemsOf(list.current);
		const index = items.indexOf(document.activeElement);
		const go = (item) => {
			event.preventDefault();
			item?.focus();
		};
		const hotkey = [...document.querySelectorAll(`[data-menu-root="${root}"] [aria-keyshortcuts]:not(:disabled)`)].find((item) => matchesHotkey(item.getAttribute("aria-keyshortcuts"), event.nativeEvent));
		if (hotkey) {
			event.preventDefault();
			hotkey.click();
			return;
		}
		if (event.key === "ArrowDown") return go(items[(index + 1) % items.length]);
		if (event.key === "ArrowUp") return go(items.at(index <= 0 ? -1 : index - 1));
		if (event.key === "Home") return go(items[0]);
		if (event.key === "End") return go(items.at(-1));
		if (event.key === "Escape" || isSub && event.key === "ArrowLeft") {
			event.preventDefault();
			return onEscape();
		}
		if (event.key === "Tab") return close();
		if (event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
			const match = [...items.slice(index + 1), ...items.slice(0, index + 1)].find((item) => fold(item.querySelector("[data-label]")?.textContent ?? "").startsWith(fold(event.key)));
			if (match) go(match);
		}
	};
	return createPortal(/* @__PURE__ */ jsx("div", {
		ref: box,
		"data-menu-root": root,
		className: MENU_POSITION_CLASSES,
		onClick: (event) => event.stopPropagation(),
		onPointerEnter,
		children: /* @__PURE__ */ jsx("div", {
			ref: list,
			id,
			role: "menu",
			"aria-labelledby": labelledBy,
			tabIndex: -1,
			onKeyDown,
			className: MENU_BOX_CLASSES,
			children: /* @__PURE__ */ jsx(MenuContext, {
				value: context,
				children
			})
		})
	}), document.body);
}
// src/components/ContextualMenu/ContextualMenu.tsx
/** Reúne acciones y enlaces secundarios en un menú que se abre desde un botón. */
function ContextualMenu({ trigger, align = "start", children }) {
	const props = trigger.props;
	const root = useId();
	const autoId = useId();
	const triggerId = props.id ?? autoId;
	const button = useRef(null);
	const [startAt, setStartAt] = useState(null);
	const open = startAt !== null;
	const { current: close } = useRef(() => {
		button.current?.focus();
		setStartAt(null);
	});
	useEffect(() => {
		if (!open) return;
		const onPointerDown = (event) => {
			const target = event.target;
			if (button.current?.contains(target) || target.closest?.(`[data-menu-root="${root}"]`)) return;
			setStartAt(null);
		};
		document.addEventListener("pointerdown", onPointerDown, true);
		return () => document.removeEventListener("pointerdown", onPointerDown, true);
	}, [open, root]);
	return /* @__PURE__ */ jsxs(Fragment, { children: [cloneElement(trigger, {
		id: triggerId,
		ref: (node) => {
			button.current = node;
			if (typeof props.ref === "function") props.ref(node);
			else if (props.ref) props.ref.current = node;
		},
		"aria-haspopup": "menu",
		"aria-expanded": open,
		"aria-controls": open ? root : void 0,
		onClick: (event) => {
			props.onClick?.(event);
			if (!event.defaultPrevented) setStartAt(open ? null : event.detail === 0 ? "first" : "menu");
		},
		onKeyDown: (event) => {
			props.onKeyDown?.(event);
			if (event.defaultPrevented || event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
			event.preventDefault();
			setStartAt(event.key === "ArrowDown" ? "first" : "last");
		}
	}), open && /* @__PURE__ */ jsx(MenuList, {
		id: root,
		root,
		anchor: button,
		labelledBy: triggerId,
		startAt,
		placement: "bottom",
		align,
		onEscape: close,
		close,
		children
	})] });
}
// src/components/internal/MenuItemContent.tsx
/** El icono, o su hueco si otras opciones lo tienen, y el texto. */
function MenuItemContent({ iconLeft, children }) {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		...iconLeft ? { "data-icon": "" } : {},
		className: iconLeft ? MENU_ICON_CLASSES : MENU_INDENT_CLASSES,
		children: iconLeft
	}), /* @__PURE__ */ jsx("span", {
		"data-label": "",
		className: "min-w-0 flex-1 wrap-break-word",
		children
	})] });
}
// src/components/ContextualMenu/ContextualMenuItem.tsx
/** Una acción del menú. */
function ContextualMenuItem(props) {
	const { as, type = "option", iconLeft, hotkey, disabled, onSelect, children, className, onClick, onPointerEnter, ...rest } = props;
	const { close, scheduleSub } = useMenu("ContextualMenuItem");
	const Tag = disabled ? "button" : as ?? "button";
	return /* @__PURE__ */ jsxs(Tag, {
		...disabled ? {} : rest,
		...Tag === "button" && {
			type: "button",
			disabled
		},
		role: "menuitem",
		tabIndex: -1,
		"aria-keyshortcuts": hotkey && hotkeyAria(hotkey),
		onPointerEnter: (event) => {
			onPointerEnter?.(event);
			if (event.pointerType === "mouse") scheduleSub(null);
		},
		onClick: (event) => {
			onClick?.(event);
			close();
			onSelect?.();
		},
		className: [
			MENU_ITEM_CLASSES,
			MENU_ITEM_TYPE_CLASSES[type],
			className
		].filter(Boolean).join(" "),
		children: [/* @__PURE__ */ jsx(MenuItemContent, {
			iconLeft,
			children
		}), hotkey && /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: `flex h-5 shrink-0 items-center text-xs font-medium ${type === "destructive" ? "text-inherit" : "text-caption group-active/item:text-inherit"}`,
			children: hotkeyText(hotkey)
		})]
	});
}
// src/components/ContextualMenu/ContextualMenuSubmenu.tsx
/** Una opción que abre otro menú al lado. */
function ContextualMenuSubmenu({ label, iconLeft, disabled, children }) {
	const { root, close, openSub, setOpenSub, scheduleSub, keepSub } = useMenu("ContextualMenuSubmenu");
	const id = useId();
	const triggerId = useId();
	const item = useRef(null);
	const [startAt, setStartAt] = useState(null);
	const open = openSub === id;
	/** Con el mouse no mueve el foco; con el teclado, entra en la primera opción. */
	const openFrom = (from) => {
		setStartAt(from);
		setOpenSub(id);
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("button", {
		ref: item,
		type: "button",
		id: triggerId,
		role: "menuitem",
		tabIndex: -1,
		disabled,
		"aria-haspopup": "menu",
		"aria-expanded": open,
		"aria-controls": open ? id : void 0,
		onPointerEnter: (event) => {
			if (event.pointerType !== "mouse" || disabled) return;
			if (!open) setStartAt(null);
			scheduleSub(id);
		},
		onClick: (event) => openFrom(event.detail === 0 ? "first" : null),
		onKeyDown: (event) => {
			if (event.key !== "ArrowRight") return;
			event.preventDefault();
			openFrom("first");
		},
		className: `${MENU_ITEM_CLASSES} ${MENU_ITEM_TYPE_CLASSES.option}`,
		children: [/* @__PURE__ */ jsx(MenuItemContent, {
			iconLeft,
			children: label
		}), /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: MENU_ICON_CLASSES,
			children: /* @__PURE__ */ jsx(ChevronRight, {})
		})]
	}), open && /* @__PURE__ */ jsx(MenuList, {
		id,
		root,
		anchor: item,
		labelledBy: triggerId,
		startAt,
		placement: "side",
		isSub: true,
		onPointerEnter: keepSub,
		onEscape: () => {
			item.current?.focus();
			setOpenSub(null);
		},
		close,
		children
	})] });
}
// src/components/Divider/Divider.tsx
var ORIENTATIONS = {
	horizontal: {
		base: "",
		sm: "border-t",
		md: "border-t-2",
		lg: "border-t-4"
	},
	vertical: {
		base: "h-auto border-t-0",
		sm: "border-l",
		md: "border-l-2",
		lg: "border-l-4"
	}
};
/** Una línea que separa grupos de contenido. */
function Divider({ orientation = "horizontal", size = "sm", className, ...rest }) {
	const styles = ORIENTATIONS[orientation];
	return /* @__PURE__ */ jsx("hr", {
		...rest,
		"aria-orientation": orientation === "vertical" ? "vertical" : void 0,
		className: [
			"shrink-0 self-stretch border-default",
			styles.base,
			styles[size],
			className
		].filter(Boolean).join(" ")
	});
}
// src/components/internal/useMaxLines.ts
/**
* Lo que comparten `Text`, `Heading` y `TextMono`: corta el texto en `maxLines` líneas y, solo si de verdad se corta, lo muestra
* entero en un tooltip. Entonces el texto recibe el foco, salvo dentro de algo que ya lo recibe. Con un `title` propio no hay tooltip.
*/
function useMaxLines({ tag, classes, maxLines, ref, className, style, title, tabIndex }) {
	const clamped = maxLines !== void 0 && maxLines >= 1;
	const allClasses = [
		classes,
		clamped && `line-clamp-(--max-lines) ${maxLines === 1 ? "break-all" : "wrap-break-word"}`,
		className
	].filter(Boolean).join(" ");
	const element = useRef(null);
	useImperativeHandle(ref, () => element.current, [tag]);
	const { focusable, tooltip } = useAutoTooltip(element, useIsTruncated(element, {
		enabled: clamped && title === void 0,
		styleKey: `${tag} ${maxLines} ${allClasses}`
	}));
	return {
		props: {
			ref: element,
			className: focusable ? `${allClasses} rounded-2xs focus-visible:outline-2 focus-visible:outline-focus` : allClasses,
			style: clamped ? {
				...style,
				"--max-lines": maxLines
			} : style,
			title,
			tabIndex: tabIndex ?? (focusable ? 0 : void 0)
		},
		tooltip
	};
}
// src/components/Heading/Heading.tsx
var TYPE_CLASSES = {
	h1: "text-h1",
	h2: "text-h2",
	h3: "text-h3"
};
/** Título de pantalla, sección o subsección. */
function Heading({ type = "h2", as: Tag = type, foreground = "default", maxLines, ref, className, style, title, tabIndex, ...rest }) {
	const { props: shared, tooltip } = useMaxLines({
		tag: Tag,
		classes: `${TYPE_CLASSES[type]} text-balance ${FOREGROUND_CLASSES$1[foreground]}`,
		maxLines,
		ref,
		className,
		style,
		title,
		tabIndex
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Tag, {
		...rest,
		...shared
	}), tooltip] });
}
// src/components/IconButton/IconButton.tsx
var SIZE_CLASSES$2 = {
	sm: "p-1",
	md: "p-2",
	lg: "p-3"
};
/** Ejecuta una acción con solo un icono. */
function IconButton({ icon, type = "primary", size = "md", htmlType = "button", className, ref, ...rest }) {
	const classes = [
		BUTTON_BASE_CLASSES,
		SIZE_CLASSES$2[size],
		BUTTON_TYPE_CLASSES[type],
		className
	];
	const button = useRef(null);
	useImperativeHandle(ref, () => button.current, []);
	const { tooltip } = useAutoTooltip(button, rest.title ? void 0 : rest["aria-label"]);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("button", {
		...rest,
		ref: button,
		type: htmlType,
		className: classes.filter(Boolean).join(" "),
		children: /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: BUTTON_ICON_CLASSES,
			children: icon
		})
	}), tooltip] });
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
	const { as = "span", size = "base", weight = size === "xs" ? "medium" : "normal", foreground = "default", maxLines, ref, className, style, title, tabIndex, ...rest } = props;
	const Tag = as;
	const { props: shared, tooltip } = useMaxLines({
		tag: as,
		classes: `${SIZE_CLASSES$1[size]} ${WEIGHT_CLASSES[weight]} text-pretty ${FOREGROUND_CLASSES$1[foreground]}`,
		maxLines,
		ref,
		className,
		style,
		title,
		tabIndex
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Tag, {
		...rest,
		...shared
	}), tooltip] });
}
// src/components/Tooltip/Tooltip.tsx
/** Explica un elemento con un texto breve que aparece al pasar el mouse, al llegar con el teclado o al tocarlo. */
function Tooltip({ text, title, trigger, placement = "top" }) {
	const props = trigger.props;
	const id = useId();
	const anchor = useRef(null);
	const { on, layer } = useTooltip(anchor, {
		text,
		title,
		placement
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(InsideTooltip, {
			value: true,
			children: cloneElement(trigger, {
				ref: (node) => {
					anchor.current = node;
					if (typeof props.ref === "function") props.ref(node);
					else if (props.ref) props.ref.current = node;
				},
				"aria-describedby": [props["aria-describedby"], id].filter(Boolean).join(" "),
				onPointerEnter: (event) => {
					props.onPointerEnter?.(event);
					on.enter(event.pointerType);
				},
				onPointerLeave: (event) => {
					props.onPointerLeave?.(event);
					on.leave(event.pointerType);
				},
				onPointerDown: (event) => {
					props.onPointerDown?.(event);
					on.down(event.pointerType);
				},
				onFocus: (event) => {
					props.onFocus?.(event);
					on.focus(event.currentTarget);
				},
				onBlur: (event) => {
					props.onBlur?.(event);
					on.blur();
				},
				onClick: (event) => {
					props.onClick?.(event);
					on.click();
				}
			})
		}),
		/* @__PURE__ */ jsx("span", {
			id,
			hidden: true,
			children: title ? `${title}. ${text}` : text
		}),
		layer
	] });
}
// src/components/internal/FormField.tsx
/** Une el control con su etiqueta y sus textos. `describedBy`: otros textos que lo describen, como la unidad. */
function useField({ id: ownId, required, helper, invalid, readOnly, describedBy }) {
	const autoId = useId();
	const id = ownId ?? autoId;
	const helperId = `${id}-helper`;
	return {
		helperId,
		control: {
			id,
			...readOnly && {
				readOnly,
				tabIndex: -1,
				autoFocus: false
			},
			"aria-required": required || void 0,
			"aria-invalid": invalid || void 0,
			"aria-describedby": [invalid && helper && helperId, ...describedBy].filter(Boolean).join(" ") || void 0
		}
	};
}
/** La etiqueta arriba, el control y el mensaje debajo. `aside`: lo que va a la derecha del mensaje, como un contador. */
function FormField({ controlId, helperId, label, required, info, showInfo = true, helper, aside, invalid, readOnly, className, style, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: ["w-full", className].filter(Boolean).join(" "),
		style,
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "mb-2 flex gap-1",
				children: [
					/* @__PURE__ */ jsx(Text, {
						as: "label",
						htmlFor: controlId,
						size: "sm",
						weight: "bold",
						onClick: readOnly ? (event) => event.preventDefault() : void 0,
						children: label
					}),
					required && /* @__PURE__ */ jsx(Text, {
						"aria-hidden": "true",
						size: "sm",
						weight: "bold",
						foreground: "red",
						children: "*"
					}),
					showInfo && info && /* @__PURE__ */ jsx("span", {
						className: "flex h-5 shrink-0 items-center",
						children: /* @__PURE__ */ jsx(Tooltip, {
							text: info,
							trigger: /* @__PURE__ */ jsx("button", {
								type: "button",
								"aria-label": `Más información sobre ${label}`,
								className: `inline-flex shrink-0 items-center justify-center rounded-sm transition-colors motion-reduce:transition-none enabled:cursor-pointer disabled:opacity-disabled focus-visible:outline-2 focus-visible:outline-focus -m-1 size-6 text-caption`,
								children: /* @__PURE__ */ jsx(Info, {
									"aria-hidden": "true",
									className: "size-4"
								})
							})
						})
					})
				]
			}),
			children,
			/* @__PURE__ */ jsxs("div", {
				className: "flex justify-between gap-3",
				children: [/* @__PURE__ */ jsx("div", {
					"aria-live": "polite",
					children: invalid && helper && /* @__PURE__ */ jsx(Text, {
						as: "p",
						id: helperId,
						size: "xs",
						foreground: "error",
						className: "mt-2",
						children: helper
					})
				}), aside]
			})
		]
	});
}
/** La caja del campo. El borde se dibuja encima (after): así no suma 2 px y mide lo mismo que un botón. */
function boxClasses({ invalid, disabled, readOnly }) {
	return [
		"relative flex rounded-sm text-sm font-normal after:pointer-events-none after:absolute after:inset-0 after:rounded-sm after:border",
		"after:transition-colors motion-reduce:after:transition-none",
		"-outline-offset-1 has-[input:focus,textarea:focus]:outline-2 has-[input:focus,textarea:focus]:outline-focus",
		"has-[input:focus,textarea:focus]:after:border-transparent has-[input:focus,textarea:focus]:after:transition-none",
		disabled ? "bg-disabled text-on-disabled" : readOnly ? "bg-disabled text-default" : "bg-surface text-default",
		disabled ? "cursor-not-allowed" : readOnly ? "cursor-default" : "cursor-text",
		invalid ? "after:border-error" : "after:border-default",
		!invalid && !(disabled || readOnly) && "hover:after:border-default-hover"
	].filter(Boolean).join(" ");
}
var CONTROL_CLASSES = "min-w-0 flex-1 outline-none placeholder:text-placeholder read-only:cursor-default disabled:cursor-not-allowed read-only:placeholder:text-inherit";
/** Pulsar cualquier parte de la caja, como la unidad o el margen, lleva el foco al control. */
function focusControl(event) {
	if (event.target.closest("input, textarea, select, button")) return;
	event.preventDefault();
	event.currentTarget.querySelector("input, textarea")?.focus();
}
/** En solo lectura, pulsar el campo no pone el cursor dentro. */
function keepFocusOut(event) {
	event.preventDefault();
}
// src/components/InputField/InputField.tsx
/** Recoge un dato corto, de una línea. */
function InputField({ label, required, info, showInfo, helper, validation = "none", type = "text", unit, id, disabled, readOnly, className, style, "aria-describedby": describedBy, ...rest }) {
	const unitId = useId();
	const invalid = validation === "error";
	const { control, helperId } = useField({
		id,
		required,
		helper,
		invalid,
		readOnly,
		describedBy: [unit && unitId, describedBy]
	});
	return /* @__PURE__ */ jsx(FormField, {
		label,
		required,
		info,
		showInfo,
		helper,
		helperId,
		invalid,
		readOnly,
		className,
		style,
		controlId: control.id,
		children: /* @__PURE__ */ jsxs("div", {
			className: `${boxClasses({
				invalid,
				disabled,
				readOnly
			})} items-center gap-2 px-3`,
			"aria-disabled": disabled || void 0,
			onMouseDown: readOnly ? keepFocusOut : focusControl,
			children: [/* @__PURE__ */ jsx("input", {
				...rest,
				...control,
				type,
				disabled,
				className: `${CONTROL_CLASSES} py-2`
			}), unit && /* @__PURE__ */ jsx("span", {
				id: unitId,
				className: "shrink-0",
				children: unit
			})]
		})
	});
}
// src/components/InputFieldOptions/InputFieldOptions.tsx
/** Recoge un dato corto junto con una opción que lo completa, como su unidad. */
function InputFieldOptions({ label, required, info, showInfo, helper, validation = "none", options, option, onOptionChange, optionsLabel, id, disabled, readOnly, className, style, "aria-describedby": describedBy, ...rest }) {
	const invalid = validation === "error";
	const { control, helperId } = useField({
		id,
		required,
		helper,
		invalid,
		readOnly,
		describedBy: [describedBy]
	});
	return /* @__PURE__ */ jsx(FormField, {
		label,
		required,
		info,
		showInfo,
		helper,
		helperId,
		invalid,
		readOnly,
		className,
		style,
		controlId: control.id,
		children: /* @__PURE__ */ jsxs("div", {
			className: `${boxClasses({
				invalid,
				disabled,
				readOnly
			})} items-center gap-2 py-1 pr-1 pl-3`,
			"aria-disabled": disabled || void 0,
			onMouseDown: readOnly ? keepFocusOut : focusControl,
			children: [/* @__PURE__ */ jsx("input", {
				...rest,
				...control,
				type: "text",
				disabled,
				className: `${CONTROL_CLASSES} py-1`
			}), /* @__PURE__ */ jsxs("span", {
				className: "relative inline-flex shrink-0 items-center",
				children: [/* @__PURE__ */ jsx("select", {
					"aria-label": optionsLabel,
					value: option,
					disabled: disabled || readOnly,
					onChange: (event) => onOptionChange(event.target.value),
					className: "appearance-none rounded-2xs transition-colors motion-reduce:transition-none py-1 pr-8 pl-2 enabled:cursor-pointer enabled:hover:bg-secondary-hover focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed *:bg-raised *:text-default",
					children: options.map(({ value, label: text }) => /* @__PURE__ */ jsx("option", {
						value,
						children: text
					}, value))
				}), /* @__PURE__ */ jsx(ChevronsUpDown, {
					"aria-hidden": "true",
					className: "pointer-events-none absolute right-2 size-5"
				})]
			})]
		})
	});
}
// src/components/InputOtp/InputOtp.tsx
var LENGTH = 6;
var GROUPS = {
	"6": [[
		0,
		1,
		2,
		3,
		4,
		5
	]],
	"3-3": [[
		0,
		1,
		2
	], [
		3,
		4,
		5
	]],
	"2-2-2": [
		[0, 1],
		[2, 3],
		[4, 5]
	]
};
var digits = (text) => text.replace(/\D/g, "");
/**
* Recoge un código de verificación de seis dígitos.
*
* Es un solo `input` transparente sobre las casillas, que son un dibujo: así se puede pegar el código, el móvil lo
* ofrece al recibirlo y el lector de pantalla lee un campo, no seis.
*/
function InputOtp({ label, required, info, showInfo, helper, validation = "none", layout = "6", id, disabled, readOnly, className, style, value, defaultValue = "", onChange, onSelect, onBlur, onPaste, onKeyDown, onClick, "aria-describedby": describedBy, ...rest }) {
	const boxes = useRef(null);
	const [typed, setTyped] = useState(digits(defaultValue).slice(0, LENGTH));
	const [selection, setSelection] = useState(null);
	const code = value === void 0 ? typed : digits(value).slice(0, LENGTH);
	const invalid = validation === "error";
	const { control, helperId } = useField({
		id,
		required,
		helper,
		invalid,
		readOnly,
		describedBy: [describedBy]
	});
	/** Elige una casilla: si tiene un dígito queda seleccionado, y lo que se escriba lo reemplaza. */
	const pick = (input, index) => {
		const { length } = input.value;
		const start = Math.max(0, Math.min(index, length, 5));
		input.setSelectionRange(start, Math.min(start + 1, length));
		setSelection([input.selectionStart, input.selectionEnd]);
	};
	const previous = useRef(code);
	useLayoutEffect(() => {
		const grew = code.length >= previous.current.length && code !== previous.current;
		previous.current = code;
		const input = boxes.current?.querySelector("input");
		if (grew && input && input === document.activeElement && input.selectionStart === input.selectionEnd) pick(input, input.selectionStart);
	}, [code]);
	const move = (event) => {
		onKeyDown?.(event);
		if (event.defaultPrevented || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
		const input = event.currentTarget;
		const start = input.selectionStart ?? 0;
		const target = {
			ArrowLeft: start - 1,
			ArrowRight: start + 1,
			Home: 0,
			End: LENGTH
		}[event.key];
		if (target === void 0) return;
		event.preventDefault();
		pick(input, target);
	};
	const pickAt = (event) => {
		onClick?.(event);
		const cells = [...boxes.current.querySelectorAll("[data-digit]")];
		pick(event.currentTarget, cells.filter((cell) => cell.getBoundingClientRect().left <= event.clientX).length - 1);
	};
	const locked = disabled || readOnly;
	const active = (index) => !readOnly && selection !== null && index >= selection[0] && index < Math.max(selection[1], selection[0] + 1);
	const border = invalid ? "border-error" : locked ? "border-default" : "border-default group-hover/otp:border-default-hover";
	const background = disabled ? "bg-disabled text-on-disabled" : readOnly ? "bg-disabled text-default" : "bg-surface";
	return /* @__PURE__ */ jsx(FormField, {
		label,
		required,
		info,
		showInfo,
		helper,
		helperId,
		invalid,
		readOnly,
		className,
		style,
		controlId: control.id,
		children: /* @__PURE__ */ jsxs("div", {
			ref: boxes,
			className: "group/otp relative inline-flex",
			onMouseDown: readOnly ? keepFocusOut : void 0,
			children: [/* @__PURE__ */ jsx("div", {
				"aria-hidden": "true",
				className: "flex items-center text-base",
				children: GROUPS[layout].map((group, i) => /* @__PURE__ */ jsxs(Fragment$1, { children: [i > 0 && /* @__PURE__ */ jsx("span", {
					className: "w-6 text-center text-caption",
					children: "–"
				}), group.map((index, position) => /* @__PURE__ */ jsx("span", {
					"data-digit": index,
					className: [
						"flex min-h-10 min-w-10 items-center justify-center border -outline-offset-1 outline-focus transition-colors motion-reduce:transition-none",
						active(index) ? "border-transparent" : border,
						background,
						position === 0 ? "rounded-l-sm" : "border-l-0",
						position === group.length - 1 && "rounded-r-sm",
						code[index] ? "font-bold" : "font-normal",
						!locked && (code[index] ? "text-default" : "text-placeholder"),
						active(index) && "relative outline-2"
					].filter(Boolean).join(" "),
					children: code[index] ?? "0"
				}, index))] }, group[0]))
			}), /* @__PURE__ */ jsx("input", {
				inputMode: "numeric",
				autoComplete: "one-time-code",
				...rest,
				...control,
				type: "text",
				value: code,
				disabled,
				onBeforeInput: (event) => {
					const { data } = event;
					if (data && !digits(data)) event.preventDefault();
				},
				onChange: (event) => {
					const input = event.currentTarget;
					const caret = digits(input.value.slice(0, input.selectionStart ?? void 0)).length;
					const next = digits(input.value).slice(0, LENGTH);
					if (next !== input.value) {
						input.value = next;
						input.setSelectionRange(caret, caret);
					}
					setTyped(next);
					onChange?.(event);
				},
				onPaste: (event) => {
					onPaste?.(event);
					if (digits(event.clipboardData.getData("text")).length >= LENGTH) event.currentTarget.select();
				},
				onKeyDown: move,
				onClick: pickAt,
				onSelect: (event) => {
					onSelect?.(event);
					setSelection([event.currentTarget.selectionStart ?? 0, event.currentTarget.selectionEnd ?? 0]);
				},
				onFocus: (event) => {
					rest.onFocus?.(event);
					setSelection([event.currentTarget.selectionStart ?? 0, event.currentTarget.selectionEnd ?? 0]);
				},
				onBlur: (event) => {
					onBlur?.(event);
					setSelection(null);
				},
				className: "absolute inset-0 w-full cursor-text text-transparent caret-transparent outline-none selection:bg-transparent read-only:cursor-default disabled:cursor-not-allowed"
			})]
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
// src/components/TextArea/TextArea.tsx
/** Con punto de miles: 1.500. */
var format = (n) => new Intl.NumberFormat("es-CO").format(n);
/** Lo que ocupa la esquina para estirar, en px: los 16 del indicador, que dibuja el navegador, y los 4 que lo separan del borde. */
var RESIZER = 20;
/** En la esquina se estira, no se enfoca. */
function inResizer(event) {
	const { right, bottom } = event.currentTarget.getBoundingClientRect();
	return event.clientX >= right - RESIZER && event.clientY >= bottom - RESIZER;
}
/** Recoge un texto largo, de varias líneas. */
function TextArea({ label, required, info, showInfo, helper: ownHelper, validation = "none", maxLength, maxLengthMessage, showCounter = true, showMicrophone = false, dictating = false, onDictatingChange, microphoneLabel = "Dictar", id, disabled, readOnly, className, style, value, defaultValue, onChange, rows = 2, "aria-describedby": describedBy, ...rest }) {
	const counterId = useId();
	const [typed, setTyped] = useState(String(defaultValue ?? "").length);
	const length = value === void 0 ? typed : String(value).length;
	const exceeded = maxLength !== void 0 && length > maxLength;
	const invalid = validation === "error" || exceeded;
	const helper = exceeded ? maxLengthMessage ?? `Escribe máximo ${format(maxLength)} caracteres` : ownHelper;
	const hasCounter = showCounter && maxLength !== void 0;
	const { control, helperId } = useField({
		id,
		required,
		helper,
		invalid,
		readOnly,
		describedBy: [hasCounter && counterId, describedBy]
	});
	return /* @__PURE__ */ jsx(FormField, {
		label,
		required,
		info,
		showInfo,
		helper,
		helperId,
		invalid,
		readOnly,
		className,
		style,
		controlId: control.id,
		aside: hasCounter && /* @__PURE__ */ jsxs(Text, {
			as: "p",
			id: counterId,
			size: "xs",
			foreground: exceeded ? "error" : "caption",
			className: "mt-2 shrink-0 tabular-nums",
			children: [
				format(length),
				"/",
				format(maxLength),
				/* @__PURE__ */ jsx("span", {
					className: "sr-only",
					children: " caracteres"
				})
			]
		}),
		children: /* @__PURE__ */ jsx("div", {
			className: `${boxClasses({
				invalid,
				disabled,
				readOnly
			})} p-1`,
			"aria-disabled": disabled || void 0,
			onMouseDown: (event) => !inResizer(event) && (readOnly ? keepFocusOut : focusControl)(event),
			children: /* @__PURE__ */ jsxs("div", {
				className: `flex min-h-22 min-w-0 flex-1 gap-2 overflow-hidden py-1 pl-2 ${showMicrophone ? "pr-1" : "pr-2"} ${disabled ? "resize-none" : "resize-y"}`,
				children: [/* @__PURE__ */ jsx("textarea", {
					...rest,
					...control,
					rows,
					value,
					defaultValue,
					disabled,
					onChange: (event) => {
						setTyped(event.target.value.length);
						onChange?.(event);
					},
					className: `${CONTROL_CLASSES} resize-none ${readOnly ? "field-sizing-content" : ""}`
				}), showMicrophone && /* @__PURE__ */ jsx("button", {
					type: "button",
					"aria-label": microphoneLabel,
					"aria-pressed": dictating,
					disabled: disabled || readOnly,
					onClick: () => onDictatingChange?.(!dictating),
					className: `inline-flex shrink-0 items-center justify-center rounded-sm transition-colors motion-reduce:transition-none enabled:cursor-pointer disabled:opacity-disabled focus-visible:outline-2 focus-visible:outline-focus self-start p-1 ${dictating ? "bg-primary-selected text-brand forced-colors:border-2" : "text-caption forced-colors:border enabled:hover:bg-secondary-hover enabled:hover:text-default enabled:active:bg-secondary-pressed"}`,
					children: /* @__PURE__ */ jsx("span", {
						"aria-hidden": "true",
						className: "inline-flex size-5 shrink-0 [&>svg]:size-full",
						children: /* @__PURE__ */ jsx(Mic, {})
					})
				})]
			})
		})
	});
}
// src/components/TextMono/TextMono.tsx
var SIZE_CLASSES = {
	base: "text-base",
	sm: "text-sm"
};
/** Identificadores y códigos, en la fuente mono y con peso normal. */
function TextMono(props) {
	const { as = "span", size = "base", foreground = "default", maxLines, ref, className, style, title, tabIndex, ...rest } = props;
	const Tag = as;
	const { props: shared, tooltip } = useMaxLines({
		tag: as,
		classes: `${SIZE_CLASSES[size]} font-normal font-mono text-pretty ${FOREGROUND_CLASSES$1[foreground]}`,
		maxLines,
		ref,
		className,
		style,
		title,
		tabIndex
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Tag, {
		...rest,
		...shared
	}), tooltip] });
}
export { Badge, BadgeFilter, Button, ContextualMenu, ContextualMenuItem, ContextualMenuSubmenu, Divider, Heading, Icon, IconButton, InputField, InputFieldOptions, InputOtp, Link, Text, TextArea, TextMono, Tooltip };
