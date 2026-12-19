import { useMemo, useState } from "react";
import { contrast, resolveColor } from "../tokens/color";
import { MIN, PAIRS } from "../tokens/contrast-pairs";
import type { Category, Mode, SemanticToken, ThemeModel } from "../tokens/parse-theme";
import { model } from "./model";
import { Callout, Code } from "./ui";

/** Debe coincidir con TOKENS_ENDPOINT de .storybook/token-editor-plugin.ts. */
const ENDPOINT = "/__humanist/tokens";
const PALETTE_REF = /^var\(--palette-([a-z0-9-]+)\)$/;
const MODES: Mode[] = ["light", "dark"];
const CATEGORIES: Array<{ id: Category; label: string }> = [
  { id: "background", label: "Background" },
  { id: "foreground", label: "Foreground" },
  { id: "border", label: "Border" },
  { id: "chart", label: "Chart" },
  { id: "effect", label: "Effect" },
];

/** Tonos de la paleta agrupados por familia y ordenados por paso: neutral → 10, 40, 50… */
const PALETTE_GROUPS = (() => {
  const groups = new Map<string, string[]>();
  for (const key of Object.keys(model.palette)) {
    const hue = key.slice(0, key.lastIndexOf("-"));
    groups.set(hue, [...(groups.get(hue) ?? []), key]);
  }
  const step = (k: string) => Number(k.slice(k.lastIndexOf("-") + 1));
  return [...groups].map(([hue, keys]) => ({ hue, keys: keys.sort((a, b) => step(a) - step(b)) }));
})();

const draftKey = (mode: Mode, cssVar: string) => `${mode}|${cssVar}`;
const raw = (t: SemanticToken, mode: Mode) => (mode === "light" ? t.light : t.dark);

/** Pares de contraste en los que interviene cada token (como texto, fondo o base). */
const PAIRS_BY_TOKEN = (() => {
  const map = new Map<string, Array<(typeof PAIRS)[number]>>();
  for (const p of PAIRS) for (const n of new Set([p.fg, p.bg, p.over].filter(Boolean) as string[])) map.set(n, [...(map.get(n) ?? []), p]);
  return map;
})();

type Pair = (typeof PAIRS)[number];
interface Failure {
  pair: Pair;
  mode: Mode;
  ratio: number;
}

/** Contraste de un par en un modo, o undefined si no se puede resolver. */
function ratioOf(m: ThemeModel, byName: Map<string, SemanticToken>, p: Pair, mode: Mode): number | undefined {
  try {
    const get = (n: string) => {
      const t = byName.get(n);
      if (!t) throw new Error(n);
      return resolveColor(raw(t, mode), mode, m);
    };
    return contrast(get(p.fg), get(p.bg), p.over ? get(p.over) : undefined);
  } catch {
    return undefined;
  }
}

/** Modelo con los borradores aplicados, para medir contraste antes de guardar. */
function withDrafts(drafts: Record<string, string>): { m: ThemeModel; byName: Map<string, SemanticToken> } {
  const tokens = model.tokens.map((t) => {
    const light = drafts[draftKey("light", t.cssVar)];
    const dark = drafts[draftKey("dark", t.cssVar)];
    return light || dark
      ? { ...t, light: light ? `var(--palette-${light})` : t.light, dark: dark ? `var(--palette-${dark})` : t.dark }
      : t;
  });
  return { m: { ...model, tokens }, byName: new Map(tokens.map((t) => [t.name, t])) };
}

function failures(m: ThemeModel, byName: Map<string, SemanticToken>, pairs: readonly Pair[]): Failure[] {
  const out: Failure[] = [];
  for (const pair of pairs) {
    for (const mode of MODES) {
      if (pair.known?.[mode]) continue; // fallo ya documentado
      const ratio = ratioOf(m, byName, pair, mode);
      if (ratio !== undefined && ratio < MIN[pair.kind]) out.push({ pair, mode, ratio });
    }
  }
  return out;
}

const baseline = withDrafts({});
const BASE_FAILURES = failures(baseline.m, baseline.byName, PAIRS).length;

function Swatch({ hex }: { hex: string }) {
  return <span className="inline-block size-6 shrink-0 rounded-xs border border-default" style={{ background: hex }} aria-hidden />;
}

function Cell({
  token,
  mode,
  draft,
  patched,
  onPick,
}: {
  token: SemanticToken;
  mode: Mode;
  draft?: string;
  patched: { m: ThemeModel; byName: Map<string, SemanticToken> };
  onPick: (key: string | undefined) => void;
}) {
  const saved = raw(token, mode);
  const current = PALETTE_REF.exec(saved)?.[1];
  const color = resolveColor(raw(patched.byName.get(token.name)!, mode), mode, patched.m);

  if (!current) {
    // color-mix u otra forma: solo lectura (el plugin tampoco la reescribe).
    return (
      <div className="flex items-center gap-2">
        <Swatch hex={color.hex} />
        <span className="text-xs text-caption">{color.label} · solo lectura</span>
      </div>
    );
  }

  const bad = (PAIRS_BY_TOKEN.get(token.name) ?? [])
    .filter((p) => !p.known?.[mode])
    .map((p) => ({ p, ratio: ratioOf(patched.m, patched.byName, p, mode) }))
    .filter((x): x is { p: Pair; ratio: number } => x.ratio !== undefined && x.ratio < MIN[x.p.kind]);
  const worst = bad.length ? Math.min(...bad.map((x) => x.ratio)) : undefined;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Swatch hex={color.hex} />
      <select
        aria-label={`${token.cssVar} (${mode === "light" ? "claro" : "oscuro"})`}
        value={draft ?? current}
        onChange={(e) => onPick(e.target.value === current ? undefined : e.target.value)}
        className={`rounded-sm border bg-surface px-2 py-1 text-xs text-default ${draft ? "border-accent-blue" : "border-default"}`}
      >
        {PALETTE_GROUPS.map((g) => (
          <optgroup key={g.hue} label={g.hue}>
            {g.keys.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {worst !== undefined && (
        <span
          className="text-xs font-bold text-feedback-error"
          title={bad.map((x) => `${x.p.fg} sobre ${x.p.bg}: ${x.ratio.toFixed(2)}:1 (mín. ${MIN[x.p.kind]}:1)`).join("\n")}
        >
          ✗ {worst.toFixed(2)}:1
        </span>
      )}
      {draft && (
        <button type="button" onClick={() => onPick(undefined)} className="text-xs text-action-link underline">
          deshacer
        </button>
      )}
    </div>
  );
}

/**
 * Editor de los tokens semánticos de color. Cada celda reasigna un token a otro
 * tono de la paleta en un modo; el contraste se recalcula en vivo contra los
 * mismos pares que verifican los tests. "Guardar" escribe theme.css (solo en
 * `storybook dev`).
 */
export function TokenEditor() {
  const [category, setCategory] = useState<Category>("background");
  const [query, setQuery] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ kind: "idle" | "saving" | "ok" | "error"; message?: string }>({ kind: "idle" });

  const patched = useMemo(() => withDrafts(drafts), [drafts]);
  const count = Object.keys(drafts).length;
  const failing = useMemo(
    () => (count ? failures(patched.m, patched.byName, PAIRS) : []),
    [count, patched],
  );

  if (!import.meta.env.DEV) {
    return (
      <Callout title="Solo disponible en local">
        <p>
          El editor escribe <Code>src/styles/theme.css</Code>, así que solo funciona con <Code>npm run storybook</Code>.
          En la versión publicada los tokens se consultan en <a href="?path=/docs/foundations-colors--docs">Colors</a>.
        </p>
      </Callout>
    );
  }

  const tokens = model.tokens.filter(
    (t) => t.category === category && (!query || t.name.includes(query.trim().toLowerCase())),
  );

  const pick = (mode: Mode, t: SemanticToken, key: string | undefined) => {
    setStatus({ kind: "idle" });
    setDrafts((d) => {
      const next = { ...d };
      if (key) next[draftKey(mode, t.cssVar)] = key;
      else delete next[draftKey(mode, t.cssVar)];
      return next;
    });
  };

  const save = async () => {
    setStatus({ kind: "saving" });
    const changes = Object.entries(drafts).map(([k, key]) => {
      const [mode, name] = k.split("|") as [Mode, string];
      return { mode, name, value: `var(--palette-${key})` };
    });
    try {
      const res = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ changes }) });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error ?? `Error ${res.status}`);
      setDrafts({});
      setStatus({ kind: "ok", message: `${changes.length} cambio(s) guardados en theme.css. Storybook se recarga solo.` });
    } catch (e) {
      setStatus({ kind: "error", message: e instanceof Error ? e.message : "No se pudo guardar" });
    }
  };

  return (
    <div className="sb-unstyled my-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`rounded-sm px-3 py-1 text-xs font-bold ${category === c.id ? "bg-action-base-solid text-action-on-base" : "bg-surface text-secondary"}`}
          >
            {c.label}
          </button>
        ))}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filtrar por nombre…"
          aria-label="Filtrar tokens por nombre"
          className="ml-auto rounded-sm border border-default bg-surface px-2 py-1 text-xs text-default"
        />
      </div>

      <div className="overflow-x-auto rounded-md border border-default">
        <table className="w-full border-collapse text-left text-sm text-default">
          <thead className="bg-surface">
            <tr>
              {["Token", "Claro", "Oscuro"].map((h) => (
                <th key={h} className="px-3 py-2 text-xs font-bold text-secondary">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-caption">
            {tokens.map((t) => (
              <tr key={t.name}>
                <td className="whitespace-nowrap px-3 py-2 align-middle font-medium">{t.cssVar}</td>
                {MODES.map((mode) => (
                  <td key={mode} className="px-3 py-2 align-middle">
                    <Cell token={t} mode={mode} draft={drafts[draftKey(mode, t.cssVar)]} patched={patched} onPick={(k) => pick(mode, t, k)} />
                  </td>
                ))}
              </tr>
            ))}
            {tokens.length === 0 && (
              <tr>
                <td colSpan={3} className="px-3 py-4 text-caption">
                  Ningún token coincide.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="sticky bottom-0 mt-3 flex flex-wrap items-center gap-3 rounded-md border border-default bg-raised px-4 py-3 text-sm shadow-md">
        <span className="text-default">
          {count === 0 ? "Sin cambios pendientes" : `${count} cambio(s) sin guardar`}
          {count > 0 && (
            <span className={failing.length > BASE_FAILURES ? "font-bold text-feedback-error" : "text-secondary"}>
              {" · "}
              {failing.length} par(es) bajo el mínimo (hoy {BASE_FAILURES})
            </span>
          )}
        </span>
        {status.message && (
          <span className={status.kind === "error" ? "font-bold text-feedback-error" : "text-feedback-success"}>{status.message}</span>
        )}
        <span className="ml-auto flex gap-2">
          <button
            type="button"
            disabled={count === 0}
            onClick={() => setDrafts({})}
            className="rounded-sm bg-surface px-3 py-1 text-xs font-bold text-secondary disabled:opacity-50"
          >
            Descartar
          </button>
          <button
            type="button"
            disabled={count === 0 || status.kind === "saving"}
            onClick={save}
            className="rounded-sm bg-action-base-solid px-3 py-1 text-xs font-bold text-action-on-base disabled:opacity-50"
          >
            {status.kind === "saving" ? "Guardando…" : "Guardar en theme.css"}
          </button>
        </span>
      </div>
    </div>
  );
}
