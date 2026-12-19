/**
 * Edición de theme.css: reasigna un token semántico a otro tono de la paleta.
 *
 * TS puro (sin DOM ni fs), así lo usan el plugin de Vite de Storybook (que
 * escribe el archivo) y los tests. Es deliberadamente estrecho: solo cambia el
 * valor `var(--palette-X)` de una línea ya existente dentro del bloque claro u
 * oscuro. No crea tokens, no toca comentarios ni alineación, y rechaza
 * cualquier otra forma de valor (color-mix, hex, referencias a semánticos).
 */
import type { Mode } from "./parse-theme";

export interface TokenChange {
  mode: Mode;
  /** Variable CSS del token: "--background-surface". */
  name: string;
  /** Nuevo valor: "var(--palette-neutral-50)". */
  value: string;
}

const NAME = /^--(background|foreground|border|chart|effect)-[a-z0-9-]+$/;
const PALETTE_VALUE = /^var\((--palette-[a-z0-9-]+)\)$/;

const HEADERS: Record<Mode, RegExp> = {
  light: /^:root,\s*\n\[data-theme="light"\]\s*\{/m,
  dark: /^\[data-theme="dark"\]\s*\{/m,
};

/** Rango [inicio, fin) del cuerpo del bloque del modo. El cierre es la primera `}` en columna 0. */
function blockRange(css: string, mode: Mode): [number, number] {
  const header = HEADERS[mode].exec(css);
  if (!header) throw new Error(`No se encontró el bloque ${mode} en theme.css`);
  const start = header.index + header[0].length;
  const close = css.indexOf("\n}", start);
  if (close < 0) throw new Error(`El bloque ${mode} de theme.css no está cerrado`);
  return [start, close];
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Aplica los cambios en memoria. Lanza un Error con el motivo si alguno no es válido; nunca aplica a medias. */
export function applyTokenChanges(css: string, changes: readonly TokenChange[]): string {
  if (changes.length === 0) throw new Error("No hay cambios que aplicar");
  let out = css;

  for (const { mode, name, value } of changes) {
    if (mode !== "light" && mode !== "dark") throw new Error(`Modo no válido: ${String(mode)}`);
    if (!NAME.test(name)) throw new Error(`Token no editable: ${name}`);
    const target = PALETTE_VALUE.exec(value)?.[1];
    if (!target) throw new Error(`Valor no válido para ${name}: ${value}. Solo se admite var(--palette-…).`);
    if (!new RegExp(`^\\s*${escape(target)}\\s*:`, "m").test(out)) throw new Error(`El tono ${target} no existe en la paleta`);

    const [start, end] = blockRange(out, mode);
    const body = out.slice(start, end);
    const line = new RegExp(`^(\\s*${escape(name)}\\s*:\\s*)var\\(--palette-[a-z0-9-]+\\)(\\s*;)`, "gm");
    const matches = body.match(line) ?? [];
    if (matches.length !== 1) {
      throw new Error(
        matches.length === 0
          ? `${name} no es editable en ${mode}: no existe o no apunta a un tono de la paleta`
          : `${name} está duplicado en ${mode}`,
      );
    }
    out = out.slice(0, start) + body.replace(line, `$1${value}$2`) + out.slice(end);
  }
  return out;
}
