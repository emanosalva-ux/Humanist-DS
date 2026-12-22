import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { newId } from "../core/model";
import { freeName } from "../core/names";
import * as op from "../core/operations";
import { Button, focusContent, focusRing, IconButton } from "./controls";
import { ConfirmDialog, type ConfirmRequest } from "./dialogs";
import { ExportDialog } from "./ExportDialog";
import { allGroups, groupTokens } from "./filter";
import { Menu } from "./Menu";
import { Nameable, type Naming } from "./Nameable";
import { collectionKey, Sidebar } from "./Sidebar";
import { StartScreen } from "./StartScreen";
import { modeKey, TokenTable, tokenKey } from "./TokenTable";
import { UpdateDialog } from "./UpdateDialog";
import { useProject } from "./useProject";

/** Un nombre a medio escribir. */
const DRAFT = "[data-draft]";

const PROJECT = "proyecto";

const isField = (el: EventTarget | null) => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;

export function App() {
  const state = useProject();
  const { project, dirty, run, undo, redo, save } = state;
  const [selected, setSelected] = useState<string>();
  const [query, setQuery] = useState("");
  const [groupChoice, setGroup] = useState("");
  const [renaming, setRenaming] = useState<string>();
  const [drafting, setDrafting] = useState(false);
  const [confirming, setConfirming] = useState<ConfirmRequest>();
  const [exporting, setExporting] = useState(false);
  const [updating, setUpdating] = useState(false);

  const collection = project?.collections.find((c) => c.id === selected) ?? project?.collections[0];
  // Un grupo desaparece con su último token: entonces se muestran todos.
  const group = collection?.tokens.some((t) => t.path.startsWith(`${groupChoice}/`)) ? groupChoice : "";

  const naming = useMemo<Naming>(
    () => ({
      current: renaming,
      start: setRenaming,
      end: (id) => setRenaming((now) => (now === id ? undefined : now)),
    }),
    [renaming],
  );

  useEffect(() => {
    document.title = project ? `${dirty ? "• " : ""}${project.name} · Gestor de tokens` : "Gestor de tokens";
  }, [project, dirty]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty || document.querySelector(DRAFT)) e.preventDefault();
    };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  /** Confirma lo que se esté escribiendo en la tabla y guarda, salvo que no sea válido. */
  const saveAll = useCallback(() => {
    document.querySelector<HTMLElement>(DRAFT)?.blur();
    setTimeout(() => {
      const invalid = document.querySelector<HTMLElement>(DRAFT);
      if (invalid) invalid.focus();
      else void save();
    });
  }, [save]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      const busy = document.querySelector("dialog[open]") !== null;
      if (key === "s") {
        e.preventDefault();
        if (busy) return;
        saveAll();
      } else if (!busy && !isField(e.target) && (key === "z" || key === "y")) {
        e.preventDefault();
        if (key === "y" || e.shiftKey) redo();
        else undo();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [saveAll, undo, redo]);

  // Al abrir, crear o cerrar un proyecto cambia toda la página.
  const lastFile = useRef(state.file);
  useEffect(() => {
    // Si ya se está escribiendo su nombre, el foco se queda ahí.
    if (lastFile.current !== state.file)
      requestAnimationFrame(() => {
        if (!isField(document.activeElement)) focusContent();
      });
    lastFile.current = state.file;
  }, [state.file]);

  const reset = () => {
    setSelected(undefined);
    setQuery("");
    setGroup("");
    setRenaming(undefined);
  };

  /** Pide permiso antes de una acción que perdería los cambios. */
  const leaving = (action: () => void) => {
    if (!dirty) return action();
    setConfirming({
      title: "¿Salir sin guardar?",
      body: <p>Los cambios sin guardar de {project?.name} se perderán.</p>,
      submit: "Salir sin guardar",
      destructive: true,
      onConfirm: action,
    });
  };

  /** Guarda una copia, sigue en ella y deja su nombre listo para cambiarlo. */
  const duplicate = async () => {
    if (project && (await state.duplicate(`${project.name} copia`))) setRenaming(PROJECT);
  };

  // Lo nuevo se crea con un nombre provisional y se nombra en su sitio.
  const newCollection = () => {
    if (!project) return;
    const id = newId();
    const name = freeName("Colección", project.collections.map((c) => c.name));
    if (run((p) => op.addCollection(p, name, id))) return;
    selectCollection(id);
    setRenaming(collectionKey(id));
  };

  const newMode = () => {
    if (!collection) return;
    const id = newId();
    const name = freeName("Modo", collection.modes.map((m) => m.name));
    if (!run((p) => op.addMode(p, collection.id, name, id))) setRenaming(modeKey(id));
  };

  const newToken = () => {
    if (!collection) return;
    const id = newId();
    const taken = [...collection.tokens.map((t) => t.path), ...allGroups(collection)];
    const path = freeName(group ? `${group}/color` : "color", taken);
    if (run((p) => op.addToken(p, collection.id, path, id))) return;
    setQuery(""); // que el token nuevo se vea
    setRenaming(tokenKey(id));
  };

  const selectCollection = (id: string) => {
    setSelected(id);
    setGroup("");
    setQuery("");
  };

  const dialogs = confirming && <ConfirmDialog request={confirming} onClose={() => setConfirming(undefined)} />;

  if (!project)
    return (
      <>
        <StartScreen
          error={state.error}
          drafting={drafting}
          onDraft={setDrafting}
          onCreate={(name) => {
            reset();
            void state.create(name);
          }}
          onImport={() => {
            reset();
            void state.importHumanist();
          }}
          onOpen={(file) => {
            reset();
            void state.open(file);
          }}
        />
        {dialogs}
      </>
    );

  const empty = collection && !groupTokens(collection, query, group).length;

  return (
    <div className="flex h-screen flex-col">
      {state.error && (
        <div role="alert" className="flex items-center gap-3 bg-error-subtle px-4 py-2 text-sm text-error">
          <p className="flex-1">{state.error}</p>
          <Button onClick={state.clearError}>Cerrar aviso</Button>
        </div>
      )}
      {state.conflict && (
        <div role="alert" className="flex items-center gap-3 bg-warning-subtle px-4 py-2 text-sm text-warning">
          <p className="flex-1">
            El archivo cambió después de abrirlo, quizá en otra pestaña. Recarga para ver esa versión o guarda la tuya
            como copia.
          </p>
          <Button
            onClick={() =>
              leaving(() => {
                void state.open(state.file!);
              })
            }
          >
            Recargar
          </Button>
          <Button onClick={() => void duplicate()}>Guardar como copia</Button>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <div className="flex w-sidebar shrink-0 flex-col border-r border-default">
          <header className="flex h-16 shrink-0 items-center gap-1 border-b border-default px-2">
            <h1 className="flex min-w-0 flex-1">
              <Nameable
                id={PROJECT}
                naming={naming}
                label="Nombre del proyecto"
                value={project.name}
                title={project.name}
                onCommit={(name) => run((p) => op.renameProject(p, name))}
                className="h-8 truncate px-2 text-h3 text-default hover:bg-primary-hover"
              >
                {project.name}
              </Nameable>
            </h1>
            <Menu
              label="Acciones del proyecto"
              items={[
                { label: "Renombrar", run: () => setRenaming(PROJECT) },
                { label: "Guardar como copia", run: () => void duplicate() },
                {
                  label: "Nuevo proyecto",
                  run: () =>
                    leaving(() => {
                      state.close();
                      setDrafting(true);
                    }),
                },
                { label: "Abrir otro", run: () => leaving(state.close) },
              ]}
            />
          </header>
          <Sidebar
            project={project}
            current={collection}
            group={group}
            naming={naming}
            onSelect={selectCollection}
            onGroup={setGroup}
            onNewCollection={newCollection}
            run={run}
            confirm={setConfirming}
          />
        </div>

        <main id="contenido" tabIndex={-1} className="flex min-w-0 flex-1 flex-col outline-none">
          <div className="flex h-16 shrink-0 items-center gap-2 border-b border-default px-4">
            <h2 className="min-w-0 flex-1 truncate text-h3 text-default">{collection?.name}</h2>
            {collection && (
              <input
                type="search"
                aria-label={`Buscar en ${collection.name}`}
                placeholder="Buscar por nombre o hex"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={`search h-8 rounded-sm border border-default bg-primary px-2 text-sm text-default placeholder:text-placeholder ${focusRing}`}
              />
            )}
            <IconButton label="Deshacer (Ctrl+Z)" inactive={!state.canUndo} onClick={undo}>
              ↶
            </IconButton>
            <IconButton label="Rehacer (Ctrl+Shift+Z)" inactive={!state.canRedo} onClick={redo}>
              ↷
            </IconButton>
            <Button onClick={() => setExporting(true)}>Exportar</Button>
            {project.source && <Button onClick={() => setUpdating(true)}>Actualizar Humanist</Button>}
            <Button variant="primary" inactive={!dirty} title="Ctrl+S" onClick={saveAll}>
              {dirty ? "Guardar cambios" : "Guardado"}
            </Button>
          </div>
          {!collection ? (
            <div className="flex flex-col items-start gap-3 p-10">
              <h2 className="text-h2 text-default">Aún no hay colecciones</h2>
              <p className="text-sm text-secondary">
                Una colección reúne tokens con los mismos modos, como una paleta. Crea la primera para empezar.
              </p>
              <Button variant="primary" onClick={newCollection}>
                Crear colección
              </Button>
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1 overflow-auto">
                <TokenTable
                  key={collection.id}
                  project={project}
                  collection={collection}
                  group={group}
                  query={query}
                  naming={naming}
                  onNewMode={newMode}
                  onLeaveGroup={() => setGroup("")}
                  run={run}
                  confirm={setConfirming}
                />
                {empty && (
                  <p role="status" className="p-4 text-sm text-secondary">
                    {query.trim() ? "Ningún token coincide con la búsqueda" : "Aún no hay tokens. Crea el primero para empezar."}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={newToken}
                className={`flex h-10 shrink-0 cursor-pointer items-center gap-3 border-t border-default px-4 text-sm font-bold text-default hover:bg-primary-hover focus-visible:ring-inset ${focusRing}`}
              >
                <span aria-hidden>+</span> Crear token
              </button>
            </>
          )}
        </main>
      </div>
      {dialogs}
      {updating && <UpdateDialog project={project} onApplied={state.adopt} onClose={() => setUpdating(false)} />}
      {exporting && (
        <ExportDialog file={state.file!} project={project} run={run} onClose={() => setExporting(false)} />
      )}
    </div>
  );
}
