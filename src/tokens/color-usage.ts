/**
 * Para qué sirve cada token de color. Foundations/Colors lo muestra junto a su
 * clase, y un test exige que todo token de color tenga su uso.
 *
 * El uso se escribe como regla (cuándo aplica); los componentes, solo como
 * ejemplo. Clave: nombre del token sin los guiones iniciales.
 */

const ACCENTS = ["primary", "green", "orange", "gray", "red", "purple", "blue", "yellow"] as const;
const FEEDBACK = { success: "éxito", warning: "advertencia", error: "error", info: "información" } as const;
const CHART_SERIES = ["green", "orange", "red", "gray", "purple", "blue"] as const;

const each = <K extends string>(keys: readonly K[], entry: (k: K) => [string, string]) =>
  Object.fromEntries(keys.map(entry));
const FEEDBACK_KEYS = Object.keys(FEEDBACK) as (keyof typeof FEEDBACK)[];

export const COLOR_USAGE: Record<string, string> = {
  // · Background: página y superficies
  "background-page-1": "Lienzo de la pantalla. Es el fondo por defecto",
  "background-page-2": "Solo el fondo del frame del UI Shell. Encima solo van text-action-default y text-action-primary-hover",
  "background-surface": "Capa de contenido sobre la página. Ej.: card, panel, tabla",
  "background-raised":
    "Elementos elevados sobre la página. Siempre con una sombra (shadow-sm a shadow-lg), porque tiene el mismo color que page-1. Ej.: menú, popover, modal, toast",
  "background-disabled": "Fondo de un control deshabilitado. El texto encima es text-action-on-disabled",
  "background-overlay": "Velo detrás de modales y drawers",
  "background-loading": "Bloque que ocupa el lugar de un contenido que aún no llega. Sin texto encima. Ej.: skeleton, imagen en carga",
  "background-loading-highlight": "Franja que recorre bg-loading mientras carga. Siempre junto a ella y más clara que ella",

  // · Background: acentos, feedback y acciones
  ...each(ACCENTS, (c) => [`background-accent-${c}`, `Fondo suave de la categoría ${c}, sin significado de estado. Ej.: badge, tag, avatar`]),
  ...each(ACCENTS, (c) => [`background-accent-${c}-solid`, `Fondo fuerte de la categoría ${c}. El texto encima es text-accent-on-${c}`]),
  ...each(FEEDBACK_KEYS, (s) => [`background-feedback-${s}`, `Fondo suave de ${FEEDBACK[s]}. Ej.: alerta, toast, banner`]),
  ...each(FEEDBACK_KEYS, (s) => [`background-feedback-${s}-solid`, `Fondo fuerte de ${FEEDBACK[s]}. El texto encima es text-feedback-on-${s}`]),
  "background-action-base-solid": "Fondo de la acción principal (CTA). El texto encima es text-action-on-base",
  "background-action-base-solid-hover": "Hover de la acción principal (CTA)",
  "background-action-primary-hover": "Hover de los controles primary, que no tienen fondo en reposo",
  "background-action-primary-small-hover": "Hover de los controles primary de 24 px o menos de alto o de ancho",
  "background-action-secondary-hover":
    "Hover de superficies interactivas amplias, que no tienen fondo en reposo. Ej.: botón secondary, fila, ítem de menú",
  "background-action-secondary-small": "Fondo en reposo de los controles secondary de 24 px o menos de alto o de ancho",
  "background-action-secondary-small-hover": "Hover de los controles secondary de 24 px o menos de alto o de ancho",
  "background-action-destructive": "Fondo de una acción que borra o no se puede deshacer",
  "background-action-destructive-hover": "Hover de una acción destructiva",

  // · Foreground (texto e iconos)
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
  "foreground-on-color-default":
    "Texto principal sobre un fondo de color sólido u oscuro, como bg-action-base-solid. No cambia entre modos. Nunca sobre superficies neutras ni fondos -alpha",
  "foreground-on-color-secondary": "Texto de apoyo sobre un fondo de color sólido u oscuro. No cambia entre modos",
  "foreground-on-color-caption": "Captions sobre un fondo de color sólido u oscuro. No cambia entre modos",

  // · Border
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

  // · Chart
  "chart-primary": "Serie de marca en reposo",
  ...each(["1", "2", "3", "4", "5", "6"], (n) => [
    `chart-primary-${n}`,
    `Paso ${n} de 6 de la escala secuencial de marca, de claro a oscuro. Para datos ordenados`,
  ]),
  "chart-primary-active": "Serie de marca resaltada o seleccionada",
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
