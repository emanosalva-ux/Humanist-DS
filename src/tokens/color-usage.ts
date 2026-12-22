/**
 * Para qué sirve cada token de color. Foundations/Colors lo muestra junto a su
 * clase, y un test exige que todo token de color tenga su uso.
 *
 * El uso se escribe como regla (cuándo aplica); los componentes, solo como
 * ejemplo. Clave: nombre del token sin los guiones iniciales.
 */

const COLORS = ["green", "orange", "gray", "red", "purple", "blue", "yellow"] as const;
const STATUS = { success: "éxito", warning: "advertencia", error: "error", info: "información" } as const;
const CHART_SERIES = ["green", "orange", "red", "gray", "purple", "blue"] as const;

const each = <K extends string>(keys: readonly K[], entry: (k: K) => [string, string]) =>
  Object.fromEntries(keys.map(entry));
const STATUS_KEYS = Object.keys(STATUS) as (keyof typeof STATUS)[];

export const COLOR_USAGE: Record<string, string> = {
  // · Background: página y superficies
  "background-primary": "Fondo principal: el lienzo de la pantalla. No es el color de marca, que es bg-brand",
  "background-secondary": "Fondo secundario: el frame del UI Shell y los controles de 24 px o menos de alto o de ancho. Encima solo van text-default, text-brand y text-caption",
  "background-surface": "Capa de contenido sobre la página. Ej.: card, panel, tabla",
  "background-raised":
    "Elementos elevados sobre la página. Siempre con una sombra (shadow-sm a shadow-lg), porque tiene el mismo color que bg-primary. Ej.: menú, popover, modal, toast",
  "background-disabled": "Fondo de un control deshabilitado. El texto encima es text-on-disabled",
  "background-overlay": "Velo detrás de modales y drawers",
  "background-loading": "Bloque que ocupa el lugar de un contenido que aún no llega. Sin texto encima. Ej.: skeleton, imagen en carga",
  "background-loading-highlight": "Franja que recorre bg-loading mientras carga. Siempre junto a ella y más clara que ella",

  // · Background: marca, interacción, estados y colores
  "background-brand": "Fondo de la acción principal (CTA) y de lo que lleva el color de marca. El texto encima es text-on-brand",
  "background-brand-hover": "Hover de bg-brand",
  "background-brand-pressed": "bg-brand mientras se presiona",
  "background-primary-hover": "Hover de lo interactivo que va sobre bg-primary y no tiene fondo en reposo. Ej.: botón secondary, fila, ítem de menú",
  "background-primary-pressed": "Esos mismos elementos mientras se presionan. El texto encima es text-default o text-brand",
  "background-primary-selected":
    "Fila, opción o ítem seleccionado. Siempre con otra señal, como un check o texto en bold. El texto encima es text-default, text-secondary o text-caption-selected",
  "background-secondary-hover": "Hover de lo que tiene bg-secondary o va sobre él. Ej.: control de 24 px o menos, ítem del UI Shell. El texto encima es text-default o text-brand",
  "background-secondary-pressed": "Esos mismos elementos mientras se presionan. El texto encima es text-default o text-brand",
  "background-destructive": "Fondo de una acción que borra o no se puede deshacer. El texto encima es text-destructive",
  "background-destructive-hover": "Hover de una acción destructiva",
  "background-destructive-pressed": "Acción destructiva mientras se presiona",
  ...each(STATUS_KEYS, (s) => [`background-${s}`, `Fondo fuerte de ${STATUS[s]}. El texto encima es text-on-${s}`]),
  ...each(STATUS_KEYS, (s) => [`background-${s}-subtle`, `Fondo suave de ${STATUS[s]}. Ej.: alerta, toast, banner`]),
  ...each(COLORS, (c) => [`background-${c}`, `Fondo fuerte de la categoría ${c}, sin significado de estado. El texto encima es text-on-${c}`]),
  ...each(COLORS, (c) => [`background-${c}-subtle`, `Fondo suave de la categoría ${c}, sin significado de estado. Ej.: badge, tag, avatar`]),

  // · Foreground (texto e iconos)
  "foreground-default": "Texto e iconos por defecto, también los títulos y los controles neutros",
  "foreground-secondary": "Texto de apoyo, un nivel por debajo de default",
  "foreground-caption": "Captions, helpers y metadatos, y el texto e icono de un control en reposo. Ej.: ítem de navegación, pestaña. El nivel más bajo de lectura",
  "foreground-placeholder": "Placeholder de un campo. Solo sobre bg-surface",
  "foreground-brand": "Texto o icono con el color de marca. También el hover de un control",
  "foreground-caption-selected": "Texto e icono de lo seleccionado que en reposo usa text-caption. Ej.: pestaña o ítem de navegación activos",
  "foreground-link": "Links",
  "foreground-destructive": "Texto e icono de una acción destructiva",
  "foreground-disabled": "Texto e icono de un control deshabilitado sin fondo",
  ...each(STATUS_KEYS, (s) => [`foreground-${s}`, `Texto o icono de ${STATUS[s]} sobre un fondo neutro o sobre bg-${s}-subtle`]),
  ...each(COLORS, (c) => [`foreground-${c}`, `Texto o icono de la categoría ${c}, sin significado de estado`]),
  "foreground-on-brand": "Texto o icono sobre bg-brand",
  ...each(COLORS, (c) => [`foreground-on-${c}`, `Texto o icono sobre bg-${c}`]),
  ...each(STATUS_KEYS, (s) => [`foreground-on-${s}`, `Texto o icono sobre bg-${s}`]),
  "foreground-on-disabled": "Texto e icono sobre bg-disabled",

  // · Border
  "border-subtle": "Contornos sutiles",
  "border-default": "Borde por defecto: divisores, contornos y controles en reposo. Ej.: card, campo, checkbox, botón secondary",
  "border-strong": "Contornos con más contraste que border-default",
  "border-on-color": "Bordes sobre un fondo de color sólido u oscuro",
  "border-default-hover": "Hover de border-default en algo interactivo. Ej.: campo, botón secondary, card con enlace",
  "border-brand": "Contorno con el color de marca. También el hover de un control de marca",
  ...each(STATUS_KEYS, (s) => [`border-${s}`, s === "error" ? "Campo con error o alerta de error con borde" : `Alerta de ${STATUS[s]} con borde`]),
  ...each(COLORS, (c) => [`border-${c}`, `Contorno de un elemento de la categoría ${c}, sin significado de estado`]),

  // · Chart
  "chart-brand": "Serie de marca en reposo",
  ...each(["1", "2", "3", "4", "5", "6"], (n) => [
    `chart-brand-${n}`,
    `Paso ${n} de 6 de la escala secuencial de marca, de claro a oscuro. Para datos ordenados`,
  ]),
  "chart-brand-active": "Serie de marca resaltada o seleccionada",
  ...each(CHART_SERIES, (c) => [`chart-${c}`, `Serie ${c} en reposo`]),
  ...each(CHART_SERIES, (c) => [`chart-${c}-active`, `Serie ${c} resaltada o seleccionada`]),
  "chart-green-alpha": "Relleno translúcido de la serie green. Ej.: área bajo una línea",
  "chart-gray-alpha": "Relleno translúcido de la serie gray. Ej.: área bajo una línea",

  // · Effect
  "effect-focus": "Anillo de foco de todo elemento interactivo (ring-focus)",
  "effect-shadow-subtle": "Color de sombra sutil. Solo como ingrediente de shadow-*, nunca directo",
  "effect-shadow-default": "Color de sombra normal. Solo como ingrediente de shadow-*, nunca directo",
  "effect-shadow-strong": "Color de sombra fuerte. Solo como ingrediente de shadow-*, nunca directo",
};
