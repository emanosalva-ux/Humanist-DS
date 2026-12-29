// Generado por `npm run build:components` desde src/. No lo edites a mano.
import { Fragment, cloneElement, createContext, useContext, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { ArrowUpDown, Check, ChevronRight, ChevronsUpDown, ExternalLink, Info, ListFilter, Mic, Minus, X } from "lucide-react";
import { copy } from "./copy.js";
// src/components/internal/avatar.ts
/** El círculo de `Avatar` y de `AvatarGroup`, sin tamaño ni color. */
var AVATAR_CIRCLE_CLASSES = "inline-flex shrink-0 items-center justify-center rounded-full align-middle select-none forced-colors:border";
/** No cambies el orden ni la cantidad: cambiaría el color de casi todas las personas. Falta el gris, que es el del «+N». */
var COLOR_CLASSES$1 = [
	"bg-blue text-on-blue",
	"bg-green text-on-green",
	"bg-purple text-on-purple",
	"bg-yellow text-on-yellow",
	"bg-orange text-on-orange",
	"bg-red text-on-red"
];
/** Convierte el identificador en un número, siempre el mismo (FNV-1a), y lo mezcla para que los consecutivos no se parezcan. */
function hash(text) {
	let h = 0x811c9dc5;
	for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
	h = Math.imul(h ^ h >>> 16, 0x85ebca6b);
	h = Math.imul(h ^ h >>> 13, 0xc2b2ae35);
	return (h ^ h >>> 16) >>> 0;
}
/** El color de una persona. Solo depende de su identificador, así que es el mismo en todas las pantallas. */
function avatarColorClasses(personId) {
	return COLOR_CLASSES$1[hash(String(personId)) % COLOR_CLASSES$1.length];
}
/** Las que no cuentan para las iniciales: «de la Cruz» da «C». */
var PARTICLES = /* @__PURE__ */ new Set([
	"de",
	"del",
	"la",
	"las",
	"los",
	"y"
]);
function initial(text = "") {
	const words = text.normalize("NFC").split(/\s+/);
	return (words.filter((word) => !PARTICLES.has(word.toLowerCase())).join(" ").match(/\p{L}/u) ?? words.join(" ").match(/\p{L}/u))?.[0].toLocaleUpperCase("es");
}
/** La inicial de los nombres y la de los apellidos. Vacía si no hay ninguna letra. */
function personInitials({ firstName, lastName }) {
	return [initial(firstName), initial(lastName)].filter((letter) => letter !== void 0);
}
function personName({ firstName, lastName = "" }) {
	return `${firstName} ${lastName}`.trim().replace(/\s+/g, " ");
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
// src/components/Avatar/Avatar.tsx
var SIZE_CLASSES$6 = {
	xs: "size-6 text-xs font-bold",
	sm: "size-8 text-xs font-bold",
	md: "size-10 text-xs font-bold",
	lg: "size-12 text-sm font-bold"
};
/** Identifica a una persona en poco espacio con sus iniciales y un color. */
function Avatar({ personId, firstName, lastName, size = "md", showTooltip = false, className, ref, ...rest }) {
	const initials = personInitials({
		firstName,
		lastName
	});
	const name = personName({
		firstName,
		lastName
	});
	const visible = initials.length > 0;
	const element = useRef(null);
	useImperativeHandle(ref, () => element.current, [visible]);
	const { focusable, tooltip } = useAutoTooltip(element, showTooltip && visible ? name : void 0);
	if (!visible) return null;
	const classes = [
		AVATAR_CIRCLE_CLASSES,
		SIZE_CLASSES$6[size],
		avatarColorClasses(personId),
		showTooltip && "focus-visible:outline-2 focus-visible:outline-focus",
		className
	];
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
		...rest,
		ref: element,
		...showTooltip ? {
			role: "img",
			"aria-label": name
		} : { "aria-hidden": true },
		tabIndex: focusable ? 0 : void 0,
		className: classes.filter(Boolean).join(" "),
		children: size === "xs" ? initials[0] : initials.join("")
	}), tooltip] });
}
// src/components/AvatarGroup/AvatarGroup.tsx
/** Con más personas, el último círculo es el «+N». */
var MAX_CIRCLES = 4;
var names = new Intl.ListFormat("es", { type: "conjunction" });
/** Muestra quiénes participan en algo cuando no caben sus nombres. */
function AvatarGroup({ avatars, "aria-label": label, className, ref, ...rest }) {
	const people = avatars.filter((person) => personInitials(person).length > 0);
	const visible = people.length > 0;
	const shown = people.length > MAX_CIRCLES ? people.slice(0, 3) : people;
	const list = names.format(people.map(personName));
	const element = useRef(null);
	useImperativeHandle(ref, () => element.current, [visible]);
	const { focusable, tooltip } = useAutoTooltip(element, list);
	if (!visible) return null;
	const classes = ["inline-flex shrink-0 -space-x-3 rounded-xl align-middle focus-visible:outline-2 focus-visible:outline-focus", className];
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("span", {
		...rest,
		ref: element,
		role: "img",
		"aria-label": `${label}: ${list}`,
		tabIndex: focusable ? 0 : void 0,
		className: classes.filter(Boolean).join(" "),
		children: [shown.map((person, index) => /* @__PURE__ */ jsx(Circle, {
			color: avatarColorClasses(person.personId),
			children: personInitials(person)[0]
		}, index)), people.length > shown.length && /* @__PURE__ */ jsxs(Circle, {
			color: "bg-gray text-on-gray tabular-nums",
			children: ["+", people.length - shown.length]
		})]
	}), tooltip] });
}
/** Un círculo de 32 px sobre un fondo de 36, que lo separa del anterior. */
function Circle({ color, children }) {
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: "flex size-9 shrink-0 items-center justify-center rounded-full bg-primary",
		children: /* @__PURE__ */ jsx("span", {
			className: `${AVATAR_CIRCLE_CLASSES} size-8 text-xs font-bold ${color}`,
			children
		})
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
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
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
// src/components/CheckboxGroup/context.ts
var CheckboxGroupContext = createContext(null);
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
// src/components/Text/Text.tsx
var SIZE_CLASSES$2 = {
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
		classes: `${SIZE_CLASSES$2[size]} ${WEIGHT_CLASSES[weight]} text-pretty ${FOREGROUND_CLASSES$1[foreground]}`,
		maxLines,
		ref,
		className,
		style,
		title,
		tabIndex
	});
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Tag, {
		...rest,
		...shared
	}), tooltip] });
}
// src/components/internal/Option.tsx
/**
* El control real: transparente, encima del dibujo y con 24 px de área. Marcarlo, el teclado y el formulario los resuelve el navegador.
* El dibujo va justo después y cambia con `peer`.
*/
var OPTION_INPUT_CLASSES = "peer absolute -top-1 -left-1 size-6 cursor-pointer appearance-none outline-none disabled:cursor-not-allowed";
/** Lo común al dibujo de la casilla y del círculo. El hover y el pressed responden también sobre el texto. */
var OPTION_BOX_CLASSES = [
	"pointer-events-none absolute inset-0 border border-brand bg-primary transition-colors motion-reduce:transition-none",
	"group-hover/option:peer-enabled:bg-secondary-hover group-active/option:peer-enabled:bg-secondary-hover",
	"peer-focus-visible:outline-2 peer-focus-visible:outline-focus peer-focus-visible:transition-none"
].join(" ");
/** Una opción de `Checkbox` o de `RadioButtonItem`: el control de 16 px (`children`) y su texto. */
function Option({ label, className, style, children }) {
	const control = /* @__PURE__ */ jsx("span", {
		className: "relative size-4 shrink-0 has-disabled:opacity-disabled",
		children
	});
	if (!label) return /* @__PURE__ */ jsx("span", {
		className: ["group/option inline-flex align-middle", className].filter(Boolean).join(" "),
		style,
		children: control
	});
	return /* @__PURE__ */ jsxs("label", {
		className: ["group/option flex w-fit cursor-pointer gap-2 py-1 text-default has-disabled:cursor-not-allowed has-disabled:text-disabled", className].filter(Boolean).join(" "),
		style,
		children: [/* @__PURE__ */ jsx("span", {
			className: "flex h-5 shrink-0 items-center",
			children: control
		}), /* @__PURE__ */ jsx(Text, {
			size: "sm",
			foreground: "inherit",
			className: "min-w-0 wrap-anywhere",
			children: label
		})]
	});
}
// src/components/internal/useCheckedAfterReset.ts
/**
* Tras un reset del formulario, el control vuelve a mostrar el valor de la app (`checked`). El navegador lo devuelve al inicial sin avisar a
* React, y React 19 hace ese reset solo al terminar una `action`. Sin `checked` no hace nada: vale lo que ponga el navegador.
*/
function useCheckedAfterReset(input, checked, form) {
	const latest = useRef(checked);
	useLayoutEffect(() => {
		latest.current = checked;
	});
	const controlled = checked !== void 0;
	useEffect(() => {
		const owner = input.current.form;
		if (!owner || !controlled) return;
		const onReset = () => setTimeout(() => {
			if (input.current && latest.current !== void 0) input.current.checked = latest.current;
		});
		owner.addEventListener("reset", onReset);
		return () => owner.removeEventListener("reset", onReset);
	}, [
		input,
		controlled,
		form
	]);
}
// src/components/Checkbox/Checkbox.tsx
var BOX_CLASSES = [
	OPTION_BOX_CLASSES,
	"rounded-2xs",
	"peer-[:not(:checked,:indeterminate)]:-outline-offset-1 peer-[:not(:checked,:indeterminate)]:peer-focus-visible:border-transparent",
	"peer-[:checked,:indeterminate]:bg-brand",
	"group-hover/option:peer-enabled:peer-[:checked,:indeterminate]:bg-brand-hover",
	"group-active/option:peer-enabled:peer-[:checked,:indeterminate]:bg-brand-pressed"
].join(" ");
var MARK_CLASSES = "pointer-events-none absolute inset-0 hidden items-center justify-center text-on-brand";
/** Marca o desmarca una opción, sola o dentro de un `CheckboxGroup`. */
function Checkbox({ label, value, checked, defaultChecked, indeterminate = false, exclusive = false, name, form, onChange, className, style, ref, ...rest }) {
	const group = useContext(CheckboxGroupContext);
	if (group && value === void 0) throw new Error("Checkbox necesita `value` dentro de un CheckboxGroup");
	const input = useRef(null);
	useImperativeHandle(ref, () => input.current, []);
	useCheckedAfterReset(input, group ? void 0 : checked, form);
	const options = group?.options;
	useEffect(() => {
		const element = input.current;
		options?.set(element, exclusive);
		return () => void options?.delete(element);
	}, [options, exclusive]);
	useLayoutEffect(() => {
		input.current.indeterminate = indeterminate;
	});
	const handleChange = (event) => {
		event.target.indeterminate = indeterminate;
		onChange?.(event);
		group?.toggle(value, event.target.checked, exclusive);
	};
	return /* @__PURE__ */ jsxs(Option, {
		label,
		className,
		style,
		children: [
			/* @__PURE__ */ jsx("input", {
				...rest,
				...group ? {
					name: group.name,
					form: group.form,
					checked: group.value.includes(value)
				} : {
					name,
					form,
					checked,
					defaultChecked
				},
				ref: input,
				type: "checkbox",
				value,
				onChange: handleChange,
				className: OPTION_INPUT_CLASSES
			}),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				className: BOX_CLASSES
			}),
			/* @__PURE__ */ jsx("span", {
				className: `${MARK_CLASSES} peer-[:checked:not(:indeterminate)]:flex`,
				children: /* @__PURE__ */ jsx(Check, {
					"aria-hidden": "true",
					className: "size-3"
				})
			}),
			/* @__PURE__ */ jsx("span", {
				className: `${MARK_CLASSES} peer-indeterminate:flex`,
				children: /* @__PURE__ */ jsx(Minus, {
					"aria-hidden": "true",
					className: "size-3"
				})
			})
		]
	});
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
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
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
/** La fila de la etiqueta: el texto (`children`), el asterisco y el icono de información. `as="span"` dentro de un `legend`, que no admite un `div`. */
function FieldHeader({ as: Tag = "div", label, required, info, showInfo = true, children }) {
	return /* @__PURE__ */ jsxs(Tag, {
		className: "mb-2 flex gap-1",
		children: [
			children,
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
	});
}
/** El mensaje de error. El contenedor siempre está en la página: así se anuncia el mensaje que aparece después. */
function FieldMessage({ id, children }) {
	return /* @__PURE__ */ jsx("div", {
		"aria-live": "polite",
		children: children && /* @__PURE__ */ jsx(Text, {
			as: "p",
			id,
			size: "xs",
			foreground: "error",
			className: "mt-2",
			children
		})
	});
}
/** La etiqueta arriba, el control y el mensaje debajo. `aside`: lo que va a la derecha del mensaje, como un contador. */
function FormField({ controlId, helperId, label, required, info, showInfo, helper, aside, invalid, readOnly, className, style, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: ["w-full", className].filter(Boolean).join(" "),
		style,
		children: [
			/* @__PURE__ */ jsx(FieldHeader, {
				label,
				required,
				info,
				showInfo,
				children: /* @__PURE__ */ jsx(Text, {
					as: "label",
					htmlFor: controlId,
					size: "sm",
					weight: "bold",
					onClick: readOnly ? (event) => event.preventDefault() : void 0,
					children: label
				})
			}),
			children,
			/* @__PURE__ */ jsxs("div", {
				className: "flex justify-between gap-3",
				children: [/* @__PURE__ */ jsx(FieldMessage, {
					id: helperId,
					children: invalid && helper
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
// src/components/internal/OptionGroup.tsx
/** El valor del grupo, lo controle la app (`value`) o no. */
function useGroupValue({ fieldset, form, value, defaultValue, onValueChange }) {
	const [own, setOwn] = useState({ value: defaultValue });
	const initial = useRef(defaultValue);
	useLayoutEffect(() => {
		initial.current = defaultValue;
	});
	useEffect(() => {
		const owner = fieldset.current.form;
		if (!owner) return;
		const onReset = (event) => setTimeout(() => !event.defaultPrevented && setOwn({ value: initial.current }));
		owner.addEventListener("reset", onReset);
		return () => owner.removeEventListener("reset", onReset);
	}, [fieldset, form]);
	const change = (next) => {
		if (value === void 0) setOwn({ value: next });
		onValueChange?.(next);
	};
	return [value === void 0 ? own.value : value, change];
}
/** La etiqueta, las opciones y el mensaje de error. `radio`: se anuncia como `radiogroup`, que admite obligatorio y error. */
function OptionGroup({ fieldset, radio = false, label, required, info, showInfo, helper, validation = "none", id, ref, className, children, "aria-describedby": describedBy, ...rest }) {
	useImperativeHandle(ref, () => fieldset.current, [fieldset]);
	const labelId = useId();
	const requiredId = useId();
	const invalid = validation === "error";
	const { control, helperId } = useField({
		id,
		required,
		helper,
		invalid,
		describedBy: [describedBy]
	});
	const hiddenRequired = required && !radio;
	return /* @__PURE__ */ jsxs("fieldset", {
		...rest,
		...control,
		...radio ? { role: "radiogroup" } : {
			"aria-required": void 0,
			"aria-invalid": void 0
		},
		ref: fieldset,
		"aria-labelledby": hiddenRequired ? `${labelId} ${requiredId}` : labelId,
		className: ["w-full min-w-0", className].filter(Boolean).join(" "),
		children: [
			/* @__PURE__ */ jsx("legend", {
				className: "relative",
				children: /* @__PURE__ */ jsxs(FieldHeader, {
					as: "span",
					label,
					required,
					info,
					showInfo,
					children: [/* @__PURE__ */ jsx(Text, {
						id: labelId,
						size: "sm",
						weight: "bold",
						children: label
					}), hiddenRequired && /* @__PURE__ */ jsx("span", {
						id: requiredId,
						className: "sr-only",
						children: copy.field.required
					})]
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "-my-1 flex flex-col",
				children
			}),
			/* @__PURE__ */ jsx(FieldMessage, {
				id: helperId,
				children: invalid && helper
			})
		]
	});
}
// src/components/CheckboxGroup/CheckboxGroup.tsx
var NONE = [];
/** Reúne varias casillas en un campo: se puede marcar una, varias o ninguna. */
function CheckboxGroup({ value, defaultValue = NONE, onValueChange, name, form, children, ...rest }) {
	const fieldset = useRef(null);
	const autoName = useId();
	const [options] = useState(() => /* @__PURE__ */ new Map());
	const [selected, change] = useGroupValue({
		fieldset,
		form,
		value,
		defaultValue,
		onValueChange: onValueChange && ((next) => onValueChange([...next]))
	});
	const toggle = (changed, checked, exclusive) => {
		const next = selected.filter((v) => v !== changed);
		if (!checked) return change(next);
		const removed = /* @__PURE__ */ new Set();
		for (const [input, isExclusive] of options) if ((exclusive || isExclusive) && !input.matches(":disabled")) removed.add(input.value);
		change([...next.filter((v) => !removed.has(v)), changed]);
	};
	return /* @__PURE__ */ jsx(OptionGroup, {
		...rest,
		form,
		fieldset,
		children: /* @__PURE__ */ jsx(CheckboxGroupContext, {
			value: {
				name: name ?? autoName,
				form,
				value: selected,
				options,
				toggle
			},
			children
		})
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
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [cloneElement(trigger, {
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
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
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
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("button", {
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
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Tag, {
		...rest,
		...shared
	}), tooltip] });
}
// src/components/IconButton/IconButton.tsx
var SIZE_CLASSES$1 = {
	sm: "p-1",
	md: "p-2",
	lg: "p-3"
};
/** Ejecuta una acción con solo un icono. */
function IconButton({ icon, type = "primary", size = "md", htmlType = "button", className, ref, ...rest }) {
	const classes = [
		BUTTON_BASE_CLASSES,
		SIZE_CLASSES$1[size],
		BUTTON_TYPE_CLASSES[type],
		className
	];
	const button = useRef(null);
	useImperativeHandle(ref, () => button.current, []);
	const { tooltip } = useAutoTooltip(button, rest.title ? void 0 : rest["aria-label"]);
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("button", {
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
				children: GROUPS[layout].map((group, i) => /* @__PURE__ */ jsxs(Fragment, { children: [i > 0 && /* @__PURE__ */ jsx("span", {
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
		children: [children, external && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(ExternalLink, {
			"aria-hidden": "true",
			className: "ml-1 inline size-4 align-middle"
		}), /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: " (se abre en otra pestaña)"
		})] })]
	});
}
// src/components/RadioButtonGroup/context.ts
var RadioButtonGroupContext = createContext(null);
function useRadioButtonGroup() {
	const group = useContext(RadioButtonGroupContext);
	if (!group) throw new Error("RadioButtonItem va dentro de un RadioButtonGroup");
	return group;
}
// src/components/RadioButtonGroup/RadioButtonGroup.tsx
/** Elige una sola opción entre pocas, todas a la vista. */
function RadioButtonGroup({ value, defaultValue, onValueChange, name, form, children, ...rest }) {
	const fieldset = useRef(null);
	const autoName = useId();
	const [selected, select] = useGroupValue({
		fieldset,
		form,
		value,
		defaultValue: defaultValue ?? null,
		onValueChange: (next) => next !== null && onValueChange?.(next)
	});
	return /* @__PURE__ */ jsx(OptionGroup, {
		...rest,
		form,
		fieldset,
		radio: true,
		children: /* @__PURE__ */ jsx(RadioButtonGroupContext, {
			value: {
				name: name ?? autoName,
				form,
				value: selected,
				select
			},
			children
		})
	});
}
// src/components/RadioButtonGroup/RadioButtonItem.tsx
/** Una opción de `RadioButtonGroup`. Solo funciona dentro de él. */
function RadioButtonItem({ label, value, onChange, className, style, ...rest }) {
	const group = useRadioButtonGroup();
	return /* @__PURE__ */ jsxs(Option, {
		label,
		className,
		style,
		children: [
			/* @__PURE__ */ jsx("input", {
				...rest,
				type: "radio",
				name: group.name,
				form: group.form,
				value,
				checked: group.value === value,
				onChange: (event) => {
					onChange?.(event);
					group.select(value);
				},
				className: OPTION_INPUT_CLASSES
			}),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				className: `${OPTION_BOX_CLASSES} rounded-full -outline-offset-1 peer-focus-visible:border-transparent`
			}),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				className: "pointer-events-none absolute inset-0 m-auto hidden size-2 rounded-full border-4 border-brand peer-checked:block"
			})
		]
	});
}
// src/components/SegmentedButton/SegmentedButton.tsx
var GroupContext = createContext(null);
function useSegmentedButton() {
	const group = useContext(GroupContext);
	if (!group) throw new Error("SegmentedButtonItem va dentro de un SegmentedButton");
	return group;
}
/** Cambia al instante entre dos o tres vistas del mismo contenido, o entre filtros que se excluyen. */
function SegmentedButton({ value, defaultValue, onValueChange, className, children, ...rest }) {
	const name = useId();
	const [internal, setInternal] = useState(defaultValue);
	const select = (next) => {
		setInternal(next);
		onValueChange?.(next);
	};
	return /* @__PURE__ */ jsx("div", {
		...rest,
		role: "radiogroup",
		className: ["inline-grid max-w-full auto-cols-[minmax(0,auto)] grid-flow-col gap-1 rounded-md bg-surface p-1 forced-colors:border", className].filter(Boolean).join(" "),
		children: /* @__PURE__ */ jsx(GroupContext, {
			value: {
				name,
				value: value ?? internal,
				select
			},
			children
		})
	});
}
// src/components/SegmentedButton/SegmentedButtonItem.tsx
var BASE_CLASSES$1 = "relative flex min-w-0 items-center justify-center gap-1 rounded-sm px-4 py-1 text-center text-sm font-semibold tracking-wide wrap-break-word transition-colors motion-reduce:transition-none max-sm:px-2 has-focus-visible:outline-2 has-focus-visible:outline-focus";
var SELECTED_CLASSES = "bg-primary text-default shadow-xs -outline-offset-1 after:pointer-events-none after:absolute after:inset-0 after:rounded-sm after:border after:border-brand has-focus-visible:after:border-transparent";
/** Una opción de `SegmentedButton`. */
function SegmentedButtonItem({ value, iconLeft, children }) {
	const group = useSegmentedButton();
	const selected = group.value === value;
	return /* @__PURE__ */ jsxs("label", {
		className: `${BASE_CLASSES$1} ${selected ? SELECTED_CLASSES : "cursor-pointer text-secondary hover:bg-surface-hover active:text-default"}`,
		children: [
			/* @__PURE__ */ jsx("input", {
				type: "radio",
				name: group.name,
				value,
				checked: selected,
				onChange: () => group.select(value),
				form: "",
				className: "sr-only"
			}),
			iconLeft && /* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				className: "inline-flex size-5 shrink-0 [&>svg]:size-full",
				children: iconLeft
			}),
			/* @__PURE__ */ jsx("span", {
				className: "min-w-0",
				children
			})
		]
	});
}
// src/components/Switch/Switch.tsx
var TRACK_CLASSES = [
	"peer block h-6 w-11 appearance-none rounded-lg border border-strong bg-secondary checked:border-brand checked:bg-brand",
	"enabled:cursor-pointer enabled:not-checked:hover:bg-secondary-hover enabled:not-checked:active:bg-secondary-hover",
	"enabled:checked:hover:bg-brand-hover enabled:checked:active:bg-brand-pressed disabled:cursor-not-allowed",
	"outline-focus transition-colors motion-reduce:transition-none focus-visible:outline-2",
	"-outline-offset-1 not-checked:focus-visible:border-transparent checked:outline-offset-0"
].join(" ");
var THUMB_CLASSES = [
	"pointer-events-none absolute top-0 left-0 flex size-6 items-center justify-center text-caption",
	"transition ease-in-out motion-reduce:transition-none peer-checked:translate-x-5 peer-checked:text-on-brand",
	"peer-enabled:peer-not-checked:peer-hover:text-default peer-enabled:peer-not-checked:peer-active:text-default"
].join(" ");
/** Activa o desactiva una sola cosa, con efecto inmediato. */
function Switch({ label, caption, validation = "none", helper, id: ownId, checked, form, className, style, ref, onKeyDown, "aria-describedby": describedBy, ...rest }) {
	const input = useRef(null);
	useImperativeHandle(ref, () => input.current, []);
	useCheckedAfterReset(input, checked, form);
	const autoId = useId();
	const id = ownId ?? autoId;
	const captionId = `${id}-caption`;
	const helperId = `${id}-helper`;
	const message = validation === "error" ? helper : void 0;
	const handleKeyDown = (event) => {
		onKeyDown?.(event);
		if (event.key === "Enter") event.preventDefault();
	};
	const control = /* @__PURE__ */ jsxs("span", {
		className: "relative inline-flex shrink-0 align-middle has-disabled:opacity-disabled",
		children: [/* @__PURE__ */ jsx("input", {
			...rest,
			ref: input,
			id,
			form,
			checked,
			type: "checkbox",
			role: "switch",
			onKeyDown: handleKeyDown,
			"aria-describedby": [
				caption && captionId,
				message && helperId,
				describedBy
			].filter(Boolean).join(" ") || void 0,
			className: TRACK_CLASSES
		}), /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: THUMB_CLASSES,
			children: /* @__PURE__ */ jsx("span", { className: "size-5 rounded-full bg-current shadow-xs forced-colors:border" })
		})]
	});
	if (!label) return /* @__PURE__ */ jsx("span", {
		className: ["inline-flex", className].filter(Boolean).join(" "),
		style,
		children: control
	});
	return /* @__PURE__ */ jsxs("div", {
		className: ["w-full", className].filter(Boolean).join(" "),
		style,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "group/switch flex w-full items-start gap-2",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex min-w-0 flex-1 flex-col gap-1 text-default group-has-disabled/switch:text-disabled",
				children: [/* @__PURE__ */ jsx(Text, {
					as: "label",
					htmlFor: id,
					size: "sm",
					weight: "bold",
					foreground: "inherit",
					className: "w-fit max-w-full cursor-pointer wrap-anywhere group-has-disabled/switch:cursor-not-allowed",
					children: label
				}), caption && /* @__PURE__ */ jsx(Text, {
					as: "p",
					id: captionId,
					size: "sm",
					foreground: "secondary",
					className: "wrap-anywhere",
					children: caption
				})]
			}), control]
		}), /* @__PURE__ */ jsx(FieldMessage, {
			id: helperId,
			children: message
		})]
	});
}
// src/components/Tabs/context.ts
var TabsContext = createContext(null);
function useTabs(name) {
	const tabs = useContext(TabsContext);
	if (!tabs) throw new Error(`${name} va dentro de Tabs`);
	return tabs;
}
// src/components/Tabs/Tabs.tsx
var LIST_CLASSES = "relative flex flex-wrap before:absolute before:inset-x-0 before:bottom-0 before:border-b before:border-default";
/** Organiza en pestañas secciones de contenido relacionadas y muestra una cada vez. */
function Tabs(props) {
	return props.type === "links" ? /* @__PURE__ */ jsx(LinkTabs, { ...props }) : /* @__PURE__ */ jsx(PanelTabs, { ...props });
}
function LinkTabs({ type, items, children: _, value: _value, defaultValue: _default, onValueChange: _change, ...rest }) {
	return /* @__PURE__ */ jsx("nav", {
		...rest,
		children: /* @__PURE__ */ jsx("ul", {
			className: LIST_CLASSES,
			children: /* @__PURE__ */ jsx(TabsContext, {
				value: { type },
				children: items
			})
		})
	});
}
var enabledTabs = (list) => [...list.querySelectorAll("[role=\"tab\"]:not(:disabled)")];
function PanelTabs({ type: _, items, children, value, defaultValue, onValueChange, "aria-label": label, "aria-labelledby": labelledBy, ...rest }) {
	const base = useId();
	const list = useRef(null);
	const [inner, setInner] = useState(defaultValue);
	const selected = value ?? inner;
	const [focused, setFocused] = useState(null);
	const [enabled, setEnabled] = useState(null);
	useLayoutEffect(() => {
		const read = () => {
			const next = enabledTabs(list.current).map((tab) => tab.value);
			setEnabled((prev) => prev && prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next);
		};
		read();
		const observer = new MutationObserver(read);
		observer.observe(list.current, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: ["disabled", "value"]
		});
		return () => observer.disconnect();
	}, []);
	const missing = enabled !== null && !enabled.includes(selected);
	useEffect(() => {
		if (missing && process.env.NODE_ENV !== "production") console.warn(`Tabs: "${selected}" no es el value de ninguna pestaña habilitada.`);
	}, [missing, selected]);
	const tabStop = enabled ? [
		focused,
		selected,
		enabled[0]
	].find((v) => v != null && enabled.includes(v)) ?? void 0 : selected;
	const onKeyDown = (event) => {
		if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		const tabs = enabledTabs(event.currentTarget);
		const index = tabs.indexOf(document.activeElement);
		if (index === -1) return;
		const next = {
			ArrowLeft: index - 1,
			ArrowRight: index + 1,
			Home: 0,
			End: -1
		}[event.key];
		if (next === void 0) return;
		event.preventDefault();
		tabs.at(next % tabs.length).focus();
	};
	return /* @__PURE__ */ jsx("div", {
		...rest,
		children: /* @__PURE__ */ jsxs(TabsContext, {
			value: {
				type: "panels",
				selected,
				tabStop,
				select: (next) => {
					if (next === selected) return;
					setInner(next);
					onValueChange?.(next);
				},
				onItemFocus: setFocused,
				idOf: (part, v) => `${base}-${part}-${encodeURIComponent(v)}`
			},
			children: [/* @__PURE__ */ jsx("div", {
				ref: list,
				role: "tablist",
				"aria-label": label,
				"aria-labelledby": labelledBy,
				onKeyDown,
				onBlur: (event) => {
					if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
				},
				className: LIST_CLASSES,
				children: items
			}), children]
		})
	});
}
// src/components/Tabs/TabsItem.tsx
var BASE_CLASSES = "relative max-w-full rounded-sm px-4 py-2 text-left text-sm font-bold wrap-break-word transition-colors after:absolute after:inset-x-0 after:bottom-0 after:transition-colors focus-visible:outline-2 focus-visible:outline-focus motion-reduce:transition-none motion-reduce:after:transition-none";
function itemClasses({ selected, disabled, className }) {
	return [
		BASE_CLASSES,
		selected ? "after:border-b-2 after:border-brand" : "after:border-b after:border-default",
		disabled ? "cursor-not-allowed text-disabled" : selected ? "text-caption-selected" : "cursor-pointer text-caption hover:text-default hover:after:border-default-hover active:text-default active:after:border-default-hover",
		className
	].filter(Boolean).join(" ");
}
/** Una pestaña de `Tabs`. */
function TabsItem(props) {
	const tabs = useTabs("TabsItem");
	if (tabs.type === "links") {
		const { as = "a", selected = false, className, ...rest } = props;
		return /* @__PURE__ */ jsx("li", {
			className: "flex max-w-full",
			children: /* @__PURE__ */ jsx(as, {
				...rest,
				"aria-current": selected ? "page" : void 0,
				className: `no-underline ${itemClasses({
					selected,
					className
				})}`
			})
		});
	}
	const { value, disabled, as: _as, selected: _selected, className, onClick, onFocus, ...rest } = props;
	const selected = value === tabs.selected;
	return /* @__PURE__ */ jsx("button", {
		...rest,
		type: "button",
		role: "tab",
		id: tabs.idOf("tab", value),
		value,
		disabled,
		"aria-selected": selected,
		"aria-controls": tabs.idOf("panel", value),
		tabIndex: value === tabs.tabStop ? 0 : -1,
		onClick: (event) => {
			onClick?.(event);
			if (!event.defaultPrevented) tabs.select(value);
		},
		onFocus: (event) => {
			onFocus?.(event);
			tabs.onItemFocus(value);
		},
		className: itemClasses({
			selected,
			disabled,
			className
		})
	});
}
// src/components/Tabs/TabsPanel.tsx
/** El contenido de una pestaña. */
function TabsPanel({ value, children, className, ...rest }) {
	const tabs = useTabs("TabsPanel");
	if (tabs.type === "links") throw new Error("TabsPanel no se usa con type=\"links\": el contenido es el de cada ruta");
	const active = value === tabs.selected;
	const [opened, setOpened] = useState(active);
	if (active && !opened) setOpened(true);
	return /* @__PURE__ */ jsx("div", {
		...rest,
		role: "tabpanel",
		id: tabs.idOf("panel", value),
		"aria-labelledby": tabs.idOf("tab", value),
		tabIndex: 0,
		hidden: !active,
		className: ["focus-visible:outline-2 focus-visible:outline-focus", className].filter(Boolean).join(" "),
		children: opened && children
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
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Tag, {
		...rest,
		...shared
	}), tooltip] });
}
export { Avatar, AvatarGroup, Badge, BadgeFilter, Button, Checkbox, CheckboxGroup, ContextualMenu, ContextualMenuItem, ContextualMenuSubmenu, Divider, Heading, Icon, IconButton, InputField, InputFieldOptions, InputOtp, Link, RadioButtonGroup, RadioButtonItem, SegmentedButton, SegmentedButtonItem, Switch, Tabs, TabsItem, TabsPanel, Text, TextArea, TextMono, Tooltip };
