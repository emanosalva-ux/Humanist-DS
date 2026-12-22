import { useMemo, useState } from "react";
import { toCss } from "../core/css";
import { cssOptions, type Collection, type CssOptions, type Project } from "../core/model";
import * as op from "../core/operations";
import { exportProject } from "./api";
import { Button, Field, focusRing } from "./controls";
import { Popup } from "./Popup";
import type { Run } from "./useProject";

interface Props {
  file: string;
  project: Project;
  run: Run;
  onClose(): void;
}

const CLASSES: Record<CssOptions["classes"], string> = {
  none: "Ninguna, solo variables",
  background: "Fondo: bg-*",
  text: "Texto: text-*",
  border: "Borde: border-*",
  all: "Todas: bg-*, text-*, border-*…",
};

function Options({ collection: c, run }: { collection: Collection; run: Run }) {
  const options = cssOptions(c);
  const [attribute, setAttribute] = useState(options.attribute);
  const [error, setError] = useState<string>();
  const set = (change: Partial<CssOptions>) => run((p) => op.setCssOptions(p, c.id, { ...options, ...change }));
  const commit = () => {
    if (attribute.trim() !== options.attribute) setError(set({ attribute }));
  };

  return (
    <fieldset className="grid grid-cols-2 items-start gap-4">
      <legend className="mb-2 text-sm font-bold text-default">{c.name}</legend>
      <label className="flex flex-col gap-1 text-sm font-bold text-default">
        Clases de Tailwind
        <select
          value={options.classes}
          onChange={(e) => void set({ classes: e.target.value as CssOptions["classes"] })}
          className={`h-9 w-full rounded-sm border border-default bg-primary px-2 font-normal ${focusRing}`}
        >
          {Object.entries(CLASSES).map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </label>
      {c.modes.length > 1 && (
        <Field
          label="Atributo que elige el modo"
          value={attribute}
          error={error}
          onChange={(e) => {
            setAttribute(e.target.value);
            setError(undefined);
          }}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
          }}
        />
      )}
    </fieldset>
  );
}

/** Opciones, vista previa y guardado del theme.css. */
export function ExportDialog({ file, project, run, onClose }: Props) {
  const result = useMemo(() => toCss(project), [project]);
  const [outcome, setOutcome] = useState<{ project: Project; text: string; failed?: boolean }>();
  // El resultado deja de valer en cuanto cambia una opción.
  const shown = outcome?.project === project ? outcome : undefined;

  const save = async () => {
    try {
      setOutcome({ project, text: `Guardado en ${await exportProject(file, project)}` });
    } catch (e) {
      setOutcome({ project, text: (e as Error).message, failed: true });
    }
  };

  const download = () => {
    if (!result.ok) return;
    const url = URL.createObjectURL(new Blob([result.css], { type: "text/css" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "theme.css";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <Popup label="Exportar" onClose={onClose} className="w-content-sm">
      <div className="flex flex-col gap-6 p-6">
        <h2 className="text-h2 text-default">Exportar {project.name}</h2>
        <div className="scroll-list flex flex-col gap-6 overflow-y-auto p-1">
          {project.collections
            .filter((c) => c.tokens.length)
            .map((c) => (
              <Options key={c.id} collection={c} run={run} />
            ))}
        </div>
        {result.ok ? (
          <section aria-labelledby="vista-previa" className="flex flex-col gap-2">
            <h3 id="vista-previa" className="text-sm font-bold text-default">
              Vista previa
            </h3>
            <pre
              tabIndex={0}
              className={`scroll-list overflow-auto rounded-sm border border-default bg-surface p-3 font-mono text-xs ${focusRing}`}
            >
              {result.css}
            </pre>
            {result.warnings.length > 0 && (
              <ul className="scroll-list overflow-y-auto rounded-sm bg-warning-subtle p-3 text-sm text-warning">
                {result.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <p role="alert" className="rounded-sm bg-error-subtle p-3 text-sm text-error">
            {result.error}
          </p>
        )}
        <div className="flex items-center justify-end gap-2">
          <p role="status" className={`min-w-0 flex-1 text-sm ${shown?.failed ? "text-error" : "text-secondary"}`}>
            {shown?.text}
          </p>
          <Button onClick={onClose}>Cerrar</Button>
          <Button inactive={!result.ok} onClick={download}>
            Descargar
          </Button>
          <Button variant="primary" inactive={!result.ok} onClick={() => void save()}>
            Guardar CSS
          </Button>
        </div>
      </div>
    </Popup>
  );
}
