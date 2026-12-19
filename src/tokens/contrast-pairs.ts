/**
 * Pares de contraste que se verifican contra theme.css.
 *
 * Criterio (WCAG 2.x AA):
 *   · text → 4.5:1 (1.4.3). Texto grande no se distingue: se exige 4.5 a todo.
 *   · ui   → 3:1 (1.4.11): bordes que son el único indicador de un control o
 *            estado, y el anillo de foco.
 *
 * La lista es EXPLÍCITA a propósito: un test de cobertura falla si aparece un
 * --foreground-* o --border-* que no esté aquí ni en EXEMPT. Así, un token
 * nuevo obliga a decidir con qué fondo se usa y si está exento.
 *
 * Valores con transparencia (…-alpha) se componen sobre `over` antes de medir.
 */
import type { Mode } from "./parse-theme";

export type Kind = "text" | "ui";

export interface Pair {
  fg: string;
  bg: string;
  /** Fondo opaco sobre el que se compone `bg` si es translúcido. */
  over?: string;
  kind: Kind;
  /**
   * Fallo conocido y aún no resuelto, por modo. El test verifica que SIGA
   * fallando: cuando se arregle el token, hay que borrar la entrada.
   */
  known?: Partial<Record<Mode, string>>;
}

export const MIN: Record<Kind, number> = { text: 4.5, ui: 3 };

/** Fondos de página y superficies sobre los que va casi todo. */
export const BASES = ["background-page-1", "background-page-2", "background-surface", "background-raised"] as const;

/**
 * Lo que va sobre `page-2` es solo `foreground-action-default` y
 * `foreground-action-primary-hover` (el fondo del frame del UI Shell). El resto
 * del texto se mide sobre estos tres.
 */
export const BASES_SIN_PAGE_2 = ["background-page-1", "background-surface", "background-raised"] as const;

const ACCENTS = ["primary", "green", "orange", "gray", "red", "purple", "blue", "yellow"] as const;
const FEEDBACK = ["success", "warning", "error", "info"] as const;

const pairs: Pair[] = [];
const add = (fg: string, bgs: readonly string[], kind: Kind, extra: Partial<Pair> = {}) => {
  for (const bg of bgs) pairs.push({ fg, bg, kind, ...extra });
};

// ── Texto sobre página y superficies ──────────────────────────────────────
for (const fg of [
  "foreground-heading",
  "foreground-default",
  "foreground-secondary",
  "foreground-caption",
  "foreground-action-primary",
  "foreground-action-link",
  "foreground-action-destructive",
  ...FEEDBACK.map((f) => `foreground-feedback-${f}`),
  ...ACCENTS.map((a) => `foreground-accent-${a}`),
]) {
  add(fg, BASES_SIN_PAGE_2, "text");
}
// Sobre page-2 (y el resto de fondos) solo van estas dos acciones.
add("foreground-action-default", BASES, "text");
// El placeholder va únicamente sobre surface (campos de formulario). No está
// exento: WCAG 1.4.3 aplica al texto de un campo activo.
add("foreground-placeholder", ["background-surface"], "text");

// ── Texto de acento sobre su fondo tintado (badges, tags) ─────────────────
for (const a of ACCENTS) add(`foreground-accent-${a}`, [`background-accent-${a}`], "text");
// Los fondos translúcidos de verde y gris son tokens de chart (chart-*-alpha):
// solo se usan como relleno de gráficos, nunca como fondo de texto.

// ── Texto sobre fondos sólidos de acento y feedback ───────────────────────
for (const a of ACCENTS) add(`foreground-accent-on-${a}`, [`background-accent-${a}-solid`], "text");
for (const f of FEEDBACK) add(`foreground-feedback-on-${f}`, [`background-feedback-${f}-solid`], "text");

// ── Feedback: texto propio y texto de cuerpo sobre su fondo tintado ───────
for (const f of FEEDBACK) {
  add(`foreground-feedback-${f}`, [`background-feedback-${f}`], "text");
  add("foreground-default", [`background-feedback-${f}`], "text");
}

// ── Acciones ──────────────────────────────────────────────────────────────
add("foreground-action-on-base", ["background-action-base-solid", "background-action-base-solid-hover"], "text");
add(
  "foreground-action-default",
  [
    "background-action-secondary-hover",
    "background-action-secondary-small",
    "background-action-secondary-small-hover",
    "background-action-primary-hover",
    "background-action-primary-small-hover",
  ],
  "text",
);
add("foreground-action-primary-hover", ["background-action-primary-hover", "background-action-primary-small-hover"], "text");
add("foreground-action-primary-hover", BASES, "text");
add("foreground-action-destructive", ["background-action-destructive", "background-action-destructive-hover"], "text");

// ── Texto sobre fondos de color ───────────────────────────────────────────
// REGLA (confirmada): on-color-* va sobre fondos de color sólidos o saturados,
// y no cambia entre modos. Se mide contra el fondo de marca (action-base-solid).
// Los fondos *-solid de acento y feedback ya tienen su propio texto
// (accent-on-*, feedback-on-*), así que no se miden con estos.
add(
  "foreground-on-color-default",
  ["background-action-base-solid"],
  "text",
);
add("foreground-on-color-secondary", ["background-action-base-solid"], "text");
add("foreground-on-color-caption", ["background-action-base-solid"], "text");

// ── Elementos de interfaz (3:1) ───────────────────────────────────────────
for (const fg of [
  "border-action-default",
  "border-feedback-error",
  "border-feedback-success",
  ...ACCENTS.map((a) => `border-accent-${a}`),
  "effect-focus",
]) {
  add(fg, BASES, "ui");
}

// ── Fallos conocidos (pendientes de decisión; ver PENDIENTES.md) ──────────
const known = (fg: string, bg: string, reasons: Partial<Record<Mode, string>>, over?: string) => {
  const pair = pairs.find((p) => p.fg === fg && p.bg === bg && p.over === over);
  if (!pair) throw new Error(`Par inexistente: ${fg} / ${bg}`);
  pair.known = reasons;
};

known("foreground-on-color-caption", "background-action-base-solid", {
  light: "neutral-300 sobre primary-600 da 3.77:1; on-color no cambia entre modos.",
  dark: "neutral-300 sobre primary-600 da 3.77:1; on-color no cambia entre modos.",
});

export const PAIRS: readonly Pair[] = pairs;

/** Tokens de texto/borde que NO se verifican, con el motivo. */
export const EXEMPT: Readonly<Record<string, string>> = {
  "foreground-action-disabled": "Elemento deshabilitado: WCAG lo exceptúa.",
  "foreground-action-on-disabled": "Elemento deshabilitado: WCAG lo exceptúa.",
  "border-default": "Divisor/borde de tarjeta decorativo; el contenido se entiende sin él.",
  "border-secondary": "Divisor decorativo.",
  "border-caption": "Divisor decorativo.",
  "border-on-color": "Borde decorativo sobre fondos de color.",
  "border-action-secondary": "El botón se identifica por su texto, no por el borde.",
  "border-action-secondary-hover": "Estado hover; el botón se identifica por su texto.",
  "border-action-primary-hover": "Estado hover; el botón se identifica por su texto.",
};
