import type { CSSProperties, ReactNode } from "react";
import { resolveColor } from "../tokens/color";
import type { Category, Mode, SemanticToken } from "../tokens/parse-theme";
import { model } from "./model";
import { Code, Table, Td } from "./ui";

const CATEGORY_TITLES: Record<Category, string> = {
  background: "Background",
  foreground: "Foreground",
  border: "Border",
  chart: "Chart",
  effect: "Effect",
};

const GROUP_TITLES: Record<string, Record<string, string>> = {
  background: { base: "Página y superficies", accent: "Acentos", feedback: "Feedback", action: "Acciones" },
  foreground: { base: "Jerarquía de texto", feedback: "Feedback", accent: "Acentos", action: "Acciones", "on-color": "Sobre fondos de color" },
  border: { base: "Generales", accent: "Acentos", feedback: "Feedback", action: "Acciones" },
  effect: { focus: "Anillo de foco", shadow: "Color de sombras" },
};

const groupTitle = (category: Category, group: string) =>
  GROUP_TITLES[category]?.[group] ?? group.charAt(0).toUpperCase() + group.slice(1);

/**
 * Fondo sólido sobre el que va un token `on-*`. Es el mismo par que verifica
 * contrast-pairs.ts: accent-on-<x> → accent-<x>-solid, feedback-on-<x> →
 * feedback-<x>-solid, action-on-base → action-base-solid, on-color-* →
 * action-base-solid y action-on-disabled → disabled.
 */
function solidBackgroundFor(name: string): string | undefined {
  const m = name.match(/^(?:foreground|border)-(accent|feedback)-on-(.+)$/);
  if (m) return `--background-${m[1]}-${m[2]}-solid`;
  if (name === "foreground-action-on-base") return "--background-action-base-solid";
  if (name === "foreground-action-on-disabled") return "--background-disabled";
  if (/^(foreground|border)-on-color(-|$)/.test(name)) return "--background-action-base-solid";
  return undefined;
}

/** Vista previa del token, pintada con el CSS real dentro de un ámbito data-theme. */
function Preview({ token }: { token: SemanticToken }) {
  const v = `var(${token.cssVar})`;
  const checker = "repeating-conic-gradient(var(--border-caption) 0% 25%, var(--background-page-1) 0% 50%) 50% / 10px 10px";
  const box: CSSProperties = { width: 56, height: 36 };
  const solid = solidBackgroundFor(token.name);
  const surface: CSSProperties = solid ? { background: `var(${solid})` } : {};

  if (token.category === "foreground") {
    return (
      <div
        className={`flex items-center justify-center rounded-sm border border-caption text-base font-bold ${solid ? "" : "bg-page-1"}`}
        style={{ ...box, ...surface, color: v }}
      >
        Aa
      </div>
    );
  }
  if (token.category === "border") {
    return <div className={`rounded-sm ${solid ? "" : "bg-page-1"}`} style={{ ...box, ...surface, border: `2px solid ${v}` }} />;
  }
  if (token.name === "effect-focus") {
    return <div className="rounded-sm bg-page-1" style={{ ...box, boxShadow: `0 0 0 2px var(--background-page-1), 0 0 0 4px ${v}` }} />;
  }
  return (
    <div className="rounded-sm border border-caption" style={{ ...box, background: `linear-gradient(${v}, ${v}), ${checker}` }} />
  );
}

function ModeCell({ token, mode }: { token: SemanticToken; mode: Mode }) {
  const color = resolveColor(mode === "light" ? token.light : token.dark, mode, model);
  return (
    <div data-theme={mode} className="flex items-center gap-3 rounded-md bg-page-1 p-2">
      <Preview token={token} />
      <div className="min-w-0 text-xs leading-4">
        <div className="font-bold text-heading">{color.label}</div>
        <div className="text-caption">{color.primitive ?? "—"}</div>
      </div>
    </div>
  );
}

/** Todos los tokens de una categoría, agrupados, con su valor en claro y oscuro. */
export function ColorCategory({
  category,
  groups: only,
  notes = {},
}: {
  category: Category;
  /** Si se indica, solo muestra esos grupos (p. ej. `effect` sin los ingredientes de `shadow-*`). */
  groups?: string[];
  notes?: Record<string, ReactNode>;
}) {
  const groups = new Map<string, SemanticToken[]>();
  for (const t of model.tokens.filter((t) => t.category === category && (!only || only.includes(t.group)))) {
    groups.set(t.group, [...(groups.get(t.group) ?? []), t]);
  }
  return (
    <div className="sb-unstyled">
      {[...groups].map(([group, tokens]) => (
        <section key={group} className="mt-8">
          <h3 className="mb-1 text-base font-bold text-heading">{groupTitle(category, group)}</h3>
          {notes[group]}
          <Table head={["Token", "Clase", "Claro", "Oscuro"]}>
            {tokens.map((t) => (
              <tr key={t.name}>
                <Td className="whitespace-nowrap font-medium">{t.cssVar}</Td>
                <Td>
                  {t.classes.length ? (
                    <span className="flex flex-wrap gap-1">
                      {t.classes.map((c) => (
                        <Code key={c}>{c}</Code>
                      ))}
                    </span>
                  ) : (
                    <span className="text-caption">var({t.cssVar})</span>
                  )}
                </Td>
                <Td className="w-64">
                  <ModeCell token={t} mode="light" />
                </Td>
                <Td className="w-64">
                  <ModeCell token={t} mode="dark" />
                </Td>
              </tr>
            ))}
          </Table>
        </section>
      ))}
    </div>
  );
}

export { CATEGORY_TITLES };
