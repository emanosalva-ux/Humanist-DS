import { useCallback, useRef, useState } from "react";
import { freeFile } from "../core/files";
import { push, redo, startHistory, undo, type History } from "../core/history";
import { createProject, type Project } from "../core/model";
import type { Result } from "../core/operations";
import { countTokens } from "./filter";
import { importTheme } from "../humanist/humanist";
import { listProjects, openProject, readHumanist, saveProject } from "./api";

interface Session {
  file: string;
  revision: string;
  history: History;
  /** El proyecto tal como está en el disco. */
  saved: Project;
}

/** Aplica una operación. Devuelve el motivo si no se puede. */
export type Run = (op: (p: Project) => Result) => string | undefined;

const messageOf = (e: unknown) => (e instanceof Error ? e.message : "No se pudo completar la acción");

export function useProject() {
  const [session, setSession] = useState<Session>();
  const [error, setError] = useState<string>();
  const [conflict, setConflict] = useState(false);
  // La sesión más reciente, para que dos acciones seguidas no partan del mismo estado.
  const latest = useRef<Session | undefined>(undefined);
  const saving = useRef(false);
  const requests = useRef(0);

  const update = useCallback((next: Session | undefined) => {
    latest.current = next;
    setSession(next);
  }, []);

  /** Ejecuta algo que habla con el disco y muestra el error si falla. */
  const attempt = useCallback(async (task: () => Promise<void>): Promise<boolean> => {
    setError(undefined);
    try {
      await task();
      return true;
    } catch (e) {
      setError(messageOf(e));
      return false;
    }
  }, []);

  const run = useCallback<Run>(
    (op) => {
      const s = latest.current;
      if (!s) return undefined;
      const result = op(s.history.present);
      if (!result.ok) return result.error;
      update({ ...s, history: push(s.history, result.project) });
      return undefined;
    },
    [update],
  );

  const travel = useCallback(
    (step: (h: History) => History) => {
      const s = latest.current;
      if (s) update({ ...s, history: step(s.history) });
    },
    [update],
  );

  const start = useCallback(
    (file: string, project: Project, revision: string) => {
      setConflict(false);
      update({ file, revision, history: startHistory(project), saved: project });
    },
    [update],
  );

  /** Al terminar una petición, dice si sigue siendo la última y nadie ha editado mientras tanto. */
  const track = useCallback(() => {
    const request = ++requests.current;
    const before = latest.current;
    return () => request === requests.current && before === latest.current;
  }, []);

  const open = useCallback(
    (file: string) =>
      attempt(async () => {
        const current = track();
        const { project, ignored, revision } = await openProject(file);
        if (!current()) return;
        start(file, project, revision);
        if (ignored)
          setError(`Este proyecto tiene ${countTokens(ignored)} de otro tipo que no se muestran. Se perderán si lo guardas`);
      }),
    [attempt, start, track],
  );

  /** Guarda un proyecto en un archivo nuevo y sigue trabajando en él. */
  const saveNew = useCallback(
    (project: Project) =>
      attempt(async () => {
        const current = track();
        const file = freeFile(project.name, (await listProjects()).map((p) => p.file));
        const result = await saveProject(file, project, null);
        if (result === "conflict") throw new Error("Ya existe un archivo con ese nombre. Inténtalo de nuevo");
        if (current()) start(file, project, result.revision);
        else throw new Error(`${project.name} se guardó, pero sigues en el proyecto que tenías abierto`);
      }),
    [attempt, start, track],
  );

  const save = useCallback(async () => {
    const s = latest.current;
    if (!s || saving.current || s.history.present === s.saved) return;
    saving.current = true;
    const project = s.history.present;
    await attempt(async () => {
      const result = await saveProject(s.file, project, s.revision);
      if (result === "conflict") return setConflict(true);
      // Mientras se guardaba pudo haber más cambios: solo se marca lo que se envió.
      const now = latest.current;
      if (now?.file === s.file) update({ ...now, revision: result.revision, saved: project });
    });
    saving.current = false;
  }, [attempt, update]);

  return {
    project: session?.history.present,
    file: session?.file,
    dirty: session !== undefined && session.history.present !== session.saved,
    canUndo: Boolean(session?.history.past.length),
    canRedo: Boolean(session?.history.future.length),
    error,
    clearError: useCallback(() => setError(undefined), []),
    conflict,
    clearConflict: useCallback(() => setConflict(false), []),
    run,
    undo: useCallback(() => travel(undo), [travel]),
    redo: useCallback(() => travel(redo), [travel]),
    save,
    open,
    /** Crea un proyecto con los colores que tiene ahora theme.css. */
    importHumanist: useCallback(async () => {
      let project: Project | undefined;
      await attempt(async () => {
        const result = importTheme((await readHumanist()).css);
        if (!result.ok) throw new Error(result.error);
        project = result.project;
      });
      return project ? saveNew(project) : false;
    }, [attempt, saveNew]),
    /**
     * Guarda el proyecto que devuelve la actualización de Humanist. Deshacer empieza de cero: los
     * estados anteriores ya no corresponden a theme.css.
     */
    adopt: useCallback(
      (project: Project) =>
        attempt(async () => {
          const s = latest.current;
          if (!s) return;
          const result = await saveProject(s.file, project, s.revision);
          if (result !== "conflict") return start(s.file, project, result.revision);
          update({ ...s, history: startHistory(project) });
          setConflict(true);
        }),
      [attempt, start, update],
    ),
    create: useCallback((name: string) => saveNew(createProject(name)), [saveNew]),
    duplicate: useCallback(
      async (name: string) => (latest.current ? saveNew({ ...latest.current.history.present, name: name.trim() }) : false),
      [saveNew],
    ),
    close: useCallback(() => {
      requests.current++;
      setConflict(false);
      setError(undefined);
      update(undefined);
    }, [update]),
  };
}
