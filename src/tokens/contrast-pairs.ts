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
export const BASES = ["background-primary", "background-secondary", "background-surface", "background-raised"] as const;

/**
 * Lo que va sobre `secondary` es solo `foreground-default`, `foreground-brand`
 * y `foreground-caption` (frame del UI Shell y controles pequeños). El resto del texto se mide sobre estos tres.
 */
export const BASES_SIN_SECONDARY = ["background-primary", "background-surface", "background-raised"] as const;

const COLORS = ["green", "orange", "gray", "red", "purple", "blue", "yellow"] as const;
const STATUS = ["success", "warning", "error", "info"] as const;

const pairs: Pair[] = [];
const add = (fg: string, bgs: readonly string[], kind: Kind, extra: Partial<Pair> = {}) => {
  for (const bg of bgs) pairs.push({ fg, bg, kind, ...extra });
};

// ── Texto sobre página y superficies ──────────────────────────────────────
for (const fg of [
  "foreground-secondary",
  "foreground-caption",
  "foreground-caption-selected",
  "foreground-link",
  "foreground-destructive",
  ...STATUS.map((s) => `foreground-${s}`),
  ...COLORS.map((c) => `foreground-${c}`),
]) {
  add(fg, BASES_SIN_SECONDARY, "text");
}
// Estos van sobre todos los fondos, también secondary.
add("foreground-default", BASES, "text");
add("foreground-brand", BASES, "text");
// El placeholder va únicamente sobre surface (campos de formulario). No está
// exento: WCAG 1.4.3 aplica al texto de un campo activo.
add("foreground-placeholder", ["background-surface"], "text");

// ── Estados y colores: su texto sobre el fondo suave y sobre el fuerte ────
for (const x of [...STATUS, ...COLORS]) {
  add(`foreground-${x}`, [`background-${x}-subtle`], "text");
  add(`foreground-on-${x}`, [`background-${x}`], "text");
}
for (const s of STATUS) add("foreground-default", [`background-${s}-subtle`], "text");
// Los fondos translúcidos de verde y gris son tokens de chart (chart-*-alpha):
// solo se usan como relleno de gráficos, nunca como fondo de texto.

// ── Marca e interacción ───────────────────────────────────────────────────
add("foreground-on-brand", ["background-brand", "background-brand-hover", "background-brand-pressed"], "text");
for (const fg of ["foreground-default", "foreground-brand"]) {
  add(
    fg,
    [
      "background-primary-hover",
      "background-primary-pressed",
      "background-primary-selected",
      "background-secondary-hover",
      "background-secondary-pressed",
    ],
    "text",
  );
}
add("foreground-secondary", ["background-primary-selected"], "text");
add("foreground-caption", ["background-secondary"], "text");
add("foreground-caption-selected", ["background-primary-selected"], "text");
add(
  "foreground-destructive",
  ["background-destructive", "background-destructive-hover", "background-destructive-pressed"],
  "text",
);

// ── Elementos de interfaz (3:1) ───────────────────────────────────────────
for (const fg of [
  "border-default",
  "border-brand",
  ...STATUS.map((s) => `border-${s}`),
  ...COLORS.map((c) => `border-${c}`),
  "effect-focus",
]) {
  add(fg, BASES, "ui");
}

// ── Fallos conocidos (excepciones aceptadas o pendientes) ──────────
const known = (fg: string, bg: string, reasons: Partial<Record<Mode, string>>, over?: string) => {
  const pair = pairs.find((p) => p.fg === fg && p.bg === bg && p.over === over);
  if (!pair) throw new Error(`Par inexistente: ${fg} / ${bg}`);
  pair.known = reasons;
};

// El borde de los campos y checkbox es border-default, por debajo de 3:1.
for (const bg of BASES) {
  known("border-default", bg, {
    light: "Es el borde de los campos y no llega a 3:1. Excepción aceptada.",
    dark: "Es el borde de los campos y no llega a 3:1. Excepción aceptada.",
  });
}

export const PAIRS: readonly Pair[] = pairs;

/** Tokens de texto/borde que NO se verifican, con el motivo. */
export const EXEMPT: Readonly<Record<string, string>> = {
  "foreground-disabled": "Elemento deshabilitado: WCAG lo exceptúa.",
  "foreground-on-disabled": "Elemento deshabilitado: WCAG lo exceptúa.",
  "border-subtle": "Divisor decorativo.",
  "border-default-hover": "Estado hover; el control ya se identifica en reposo.",
  "border-strong": "Divisor decorativo.",
  "border-on-color": "Borde decorativo sobre fondos de color.",
};
