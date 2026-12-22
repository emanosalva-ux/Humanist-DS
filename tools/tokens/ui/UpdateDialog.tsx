import { useEffect, useMemo, useState, type ReactNode } from "react";
import { resolveColor } from "../../../src/tokens/color";
import { parseTheme } from "../../../src/tokens/parse-theme";
import type { Project } from "../core/model";
import { planUpdate, type Change, type Plan } from "../humanist/humanist";
import type { TestResult, Usage } from "../server/humanist";
import { applyHumanist, readHumanist, testHumanist } from "./api";
import { Button } from "./controls";
import { Popup } from "./Popup";
import { Swatch } from "./Swatch";

interface Props {
  project: Project;
  onApplied(project: Project): Promise<boolean>;
  onClose(): void;
}

/** "var(--palette-neutral-50)" → "neutral-50"; con opacidad, "neutral-50 · 20%". */
const short = (value: string) =>
  value
    .replace(/^color-mix\(in srgb, (.+) (?:var\(--alpha-(\d+)\)|([\d.]+)%), transparent\)$/, (_, v: string, a?: string, n?: string) => `${v} · ${a ?? n}%`)
    .replace(/var\(--(?:palette-)?([\w-]+)\)/, "$1");

function Color({ css, value, mode }: { css: string; value: string; mode: string }) {
  const model = useMemo(() => parseTheme(css), [css]);
  const color = resolveColor(value, mode === "Dark" ? "dark" : "light", model);
  return (
    <span className="inline-flex items-center gap-1">
      <Swatch color={{ hex: color.hex, alpha: color.a }} /> {short(value)}
    </span>
  );
}

function List({ title, tone, children }: { title: string; tone?: "warning" | "error"; children: ReactNode }) {
  const look = { warning: "rounded-sm bg-warning-subtle p-3 text-warning", error: "rounded-sm bg-error-subtle p-3 text-error" };
  return (
    <section role={tone === "error" ? "alert" : undefined} className={`flex flex-col gap-2 text-sm ${tone ? look[tone] : "text-default"}`}>
      <h3 className="font-bold">{title}</h3>
      <ul className="flex flex-col gap-2">{children}</ul>
    </section>
  );
}

function ChangeRow({ change: c, before, after }: { change: Change; before: string; after: string }) {
  return (
    <li className="flex flex-wrap items-center gap-2">
      <span className="font-mono">{c.name.slice(2)}</span>
      {c.kind === "rename" && <span className="text-secondary">antes {c.from.slice(2)}</span>}
      {c.kind === "update" && (
        <>
          {c.mode !== "Valor" && <span className="text-secondary">{c.mode}</span>}
          <Color css={before} value={c.before} mode={c.mode} />
          <span aria-label="pasa a">→</span>
          <Color css={after} value={c.after} mode={c.mode} />
        </>
      )}
      {c.kind === "create" &&
        c.values.map((v) => (
          <span key={v.mode} className="inline-flex items-center gap-1">
            {v.mode !== "Valor" && <span className="text-secondary">{v.mode}</span>}
            <Color css={after} value={v.value} mode={v.mode} />
          </span>
        ))}
    </li>
  );
}

const TITLES: Array<[Change["kind"], string]> = [
  ["update", "Cambian de color"],
  ["create", "Nuevos"],
  ["rename", "Cambian de nombre"],
];

/** Lo que queda por hacer fuera de theme.css. */
function pendingOf(plan: Plan, usages: Usage[]): string[] {
  const created = plan.changes.filter((c) => c.kind === "create" && !c.name.startsWith("--palette-")).map((c) => c.name.slice(2));
  const paired = created.filter((n) => /^(foreground|border)-/.test(n));
  return [
    ...(created.length ? [`Escribe para qué sirve ${created.join(", ")} en src/tokens/color-usage.ts`] : []),
    ...(paired.length ? [`Añade el contraste de ${paired.join(", ")} en src/tokens/contrast-pairs.ts`] : []),
    ...usages.map((u) => `Cambia el nombre antiguo de ${u.name} en ${u.files.join(", ")}`),
  ];
}

/** Revisa los cambios de un proyecto importado y los lleva al theme.css de Humanist. */
export function UpdateDialog({ project, onApplied, onClose }: Props) {
  const [theme, setTheme] = useState<{ css: string; revision: string }>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ plan: Plan; usages: Usage[] }>();
  const [tests, setTests] = useState<TestResult>();

  useEffect(() => {
    readHumanist().then(setTheme, (e: Error) => setError(e.message));
  }, []);

  const result = useMemo(() => (theme ? planUpdate(theme.css, project) : undefined), [theme, project]);
  const plan = done?.plan ?? (result?.ok ? result : undefined);

  const apply = async () => {
    if (!theme || !result?.ok || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const applied = await applyHumanist(project, theme.revision);
      setDone({ plan: result, usages: applied.usages });
      await onApplied(applied.project);
      setTests(await testHumanist());
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  const close = () => {
    if (!busy) onClose();
  };

  const pending = done ? pendingOf(done.plan, done.usages) : [];

  return (
    <Popup label="Actualizar Humanist" onClose={close} className="w-content-sm">
      <div className="flex flex-col gap-6 p-6" aria-busy={busy}>
        <h2 className="text-h2 text-default">{done ? "theme.css actualizado" : "Actualizar Humanist"}</h2>
        <div className="scroll-tall flex flex-col gap-6 overflow-y-auto" tabIndex={0} aria-label="Cambios" role="region">
          {error && (
            <List title="No se ha podido completar" tone="error">
              <li>{error}</li>
            </List>
          )}
          {!result && !error && <p className="text-sm text-secondary">Leyendo theme.css…</p>}
          {!done && result && !result.ok && (
            <List title="Corrige esto antes de actualizar" tone="error">
              {result.errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </List>
          )}
          {done && (
            <>
              {!tests && !error && <p role="status" className="text-sm text-secondary">Pasando los tests…</p>}
              {tests?.ok && <p role="status" className="text-sm text-success">Todos los tests pasan.</p>}
              {tests && !tests.ok && (
                <List title="Hay tests que fallan" tone="warning">
                  {pending.length > 0 && <li>Es normal hasta completar lo que queda por hacer.</li>}
                  {tests.failed.slice(0, 10).map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                  {tests.failed.length > 10 && <li>Y {tests.failed.length - 10} más</li>}
                </List>
              )}
              {pending.length > 0 && (
                <List title="Queda por hacer">
                  {pending.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </List>
              )}
              <p className="text-sm text-secondary">
                El theme.css anterior está en tools/tokens/salida/theme-anterior.css. No se ha hecho commit.
              </p>
            </>
          )}
          {!done && plan && !plan.changes.length && <p className="text-sm text-secondary">No hay cambios que llevar a theme.css.</p>}
          {!done && plan && plan.contrast.length > 0 && (
            <List title="Dejarían de cumplir el contraste mínimo" tone="warning">
              {plan.contrast.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </List>
          )}
          {!done &&
            plan &&
            TITLES.map(([kind, title]) => {
              const list = plan.changes.filter((c) => c.kind === kind);
              return (
                list.length > 0 && (
                  <List key={kind} title={`${title} (${list.length})`}>
                    {list.map((c) => (
                      <ChangeRow key={c.name + (c.kind === "update" ? c.mode : "")} change={c} before={theme!.css} after={plan.css} />
                    ))}
                  </List>
                )
              );
            })}
          {!done && plan && plan.removed.length > 0 && (
            <List title="Eliminados aquí, pero siguen en theme.css">
              <li className="text-secondary">En Humanist los tokens se renombran, no se eliminan.</li>
              {plan.removed.map((r) => (
                <li key={r} className="font-mono">
                  {r.slice(2)}
                </li>
              ))}
            </List>
          )}
          {!done && plan && plan.notes.length > 0 && (
            <List title="No se lleva a Humanist">
              {plan.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </List>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button inactive={busy} onClick={close}>
            {done ? "Cerrar" : "Cancelar"}
          </Button>
          {!done && (
            <Button variant="primary" inactive={busy || !plan?.changes.length} onClick={() => void apply()}>
              Actualizar theme.css
            </Button>
          )}
        </div>
      </div>
    </Popup>
  );
}
