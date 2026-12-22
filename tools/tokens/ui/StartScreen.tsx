import { useEffect, useState } from "react";
import { listProjects, type Listed } from "./api";
import { Button, focusRing } from "./controls";
import { NameInput } from "./Nameable";

interface Props {
  error?: string;
  /** Se está escribiendo el nombre de un proyecto nuevo. */
  drafting: boolean;
  onDraft(drafting: boolean): void;
  onCreate(name: string): void;
  onImport(): void;
  onOpen(file: string): void;
}

export function StartScreen({ error, drafting, onDraft, onCreate, onImport, onOpen }: Props) {
  const [projects, setProjects] = useState<Listed[]>();
  const [listError, setListError] = useState<string>();

  useEffect(() => {
    listProjects().then(setProjects, (e: Error) => setListError(e.message));
  }, []);

  const problem = error ?? listError;
  return (
    <main id="contenido" tabIndex={-1} className="mx-auto flex max-w-content-sm flex-col gap-6 p-10 outline-none">
      <div className="flex items-center justify-between">
        <h1 className="text-h1 text-default">Gestor de tokens</h1>
        <div className="flex gap-2">
          <Button onClick={onImport}>Importar Humanist</Button>
          <Button variant="primary" onClick={() => onDraft(true)}>
            Nuevo proyecto
          </Button>
        </div>
      </div>
      {problem && (
        <p role="alert" className="rounded-sm bg-error-subtle p-3 text-sm text-error">
          {problem}
        </p>
      )}
      <section aria-labelledby="guardados" className="flex flex-col gap-3">
        <h2 id="guardados" className="text-h2 text-default">
          Proyectos guardados
        </h2>
        {projects?.length === 0 && !drafting && (
          <p className="text-sm text-secondary">Aún no hay proyectos. Crea el primero para empezar.</p>
        )}
        <ul className="flex flex-col gap-2">
          {drafting && (
            <li className="flex rounded-md border border-default bg-surface p-4">
              <NameInput
                label="Nombre del proyecto"
                value=""
                hint="Escribe el nombre y pulsa Enter"
                onCommit={(name) => void onCreate(name)}
                onDone={() => onDraft(false)}
              />
            </li>
          )}
          {projects?.map((p) => (
            <li key={p.file}>
              {p.error ? (
                <div className="rounded-md border border-default p-4 text-sm">
                  <p className="font-bold text-default">{p.name}</p>
                  <p className="text-error">No se puede abrir. {p.error}</p>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpen(p.file)}
                  className={`w-full cursor-pointer rounded-md border border-default bg-surface p-4 text-left text-sm hover:bg-primary-hover ${focusRing}`}
                >
                  <span className="block font-bold text-default">{p.name}</span>
                  <span className="text-caption">{p.file}.json</span>
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
