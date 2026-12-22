import type { CSSProperties } from "react";
import { COLOR_USAGE } from "../tokens/color-usage";
import { colorUseOf, type Category, type ColorUse, type SemanticToken } from "../tokens/parse-theme";
import { model } from "./model";

const CATEGORY_TITLES: Record<Category, string> = {
  background: "Background",
  foreground: "Foreground",
  border: "Border",
  chart: "Chart",
  effect: "Effect",
};

const PROPERTY_TITLES: Partial<Record<Category, string>> = { background: "Fondo", foreground: "Texto", border: "Borde" };

/**
 * Fondo sobre el que va un token `on-*`: `on-<x>` → `background-<x>`. Es el mismo par que
 * verifica contrast-pairs.ts. `border-on-color` se muestra sobre el fondo de marca.
 */
function solidBackgroundFor(name: string): string | undefined {
  if (name === "border-on-color") return "--background-brand";
  const on = name.match(/^foreground-on-(.+)$/)?.[1];
  return on && `--background-${on}`;
}

/** Vista previa del token, pintada con el CSS real. Sigue el tema elegido en la barra de Storybook. */
function Preview({ token }: { token: SemanticToken }) {
  const v = `var(${token.cssVar})`;
  const checker = "repeating-conic-gradient(var(--border-subtle) 0% 25%, var(--background-primary) 0% 50%) 50% / 10px 10px";
  const box: CSSProperties = { width: 48, height: 48, flexShrink: 0 };
  const solid = solidBackgroundFor(token.name);
  const surface: CSSProperties = solid ? { background: `var(${solid})` } : {};

  if (token.category === "foreground") {
    return (
      <div
        className={`flex items-center justify-center rounded-2xs border border-subtle text-base font-bold ${solid ? "" : "bg-primary"}`}
        style={{ ...box, ...surface, color: v }}
      >
        Aa
      </div>
    );
  }
  if (token.category === "border") {
    return <div className={`rounded-2xs ${solid ? "" : "bg-primary"}`} style={{ ...box, ...surface, border: `2px solid ${v}` }} />;
  }
  if (token.name === "effect-focus") {
    return <div className="rounded-2xs bg-primary" style={{ ...box, boxShadow: `0 0 0 2px var(--background-primary), 0 0 0 4px ${v}` }} />;
  }
  return (
    <div className="rounded-2xs border border-subtle" style={{ ...box, background: `linear-gradient(${v}, ${v}), ${checker}` }} />
  );
}

/** El uso, con las clases que nombra en tipografía mono. */
function Usage({ text }: { text: string }) {
  const parts = text.split(/(\b(?:bg|text|border|ring|shadow)-[a-z0-9-]*[a-z0-9])/g);
  return (
    <p className="text-sm text-caption">
      {parts.map((p, i) => (i % 2 ? <span key={i} className="font-mono">{p}</span> : p))}
    </p>
  );
}

/**
 * Los tokens de una sección, separados por fondo, texto y borde. Cada token es una fila sin borde ni fondo: la muestra a la izquierda y
 * su clase y su uso a la derecha.
 */
export function ColorList({ use }: { use: ColorUse }) {
  const groups = new Map<string, SemanticToken[]>();
  for (const t of model.tokens.filter((t) => colorUseOf(t) === use)) {
    const title = PROPERTY_TITLES[t.category] ?? t.group;
    groups.set(title, [...(groups.get(title) ?? []), t]);
  }
  return (
    <div className="sb-unstyled">
      {[...groups].map(([title, tokens]) => (
        <section key={title} className="mt-6">
          {groups.size > 1 && <h3 className="mb-1 text-base font-bold text-default">{title}</h3>}
          <ul className="my-4 flex flex-col gap-2">
            {tokens.map((t) => (
              <li key={t.name} className="flex items-center gap-6 py-2">
                <Preview token={t} />
                <div className="min-w-0 space-y-2">
                  <p className="flex flex-wrap gap-1">
                    {t.classes.map((c) => (
                      <code key={c}>{c}</code>
                    ))}
                  </p>
                  <Usage text={COLOR_USAGE[t.name] ?? ""} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export { CATEGORY_TITLES };
