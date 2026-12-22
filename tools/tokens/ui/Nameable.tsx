import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { focusLater, focusRing } from "./controls";

/** Qué nombre se está escribiendo ahora. Solo puede haber uno. */
export interface Naming {
  current?: string;
  start(id: string): void;
  end(id: string): void;
}

type Commit = (value: string, byKeyboard: boolean) => string | undefined;

interface InputProps {
  label: string;
  value: string;
  hint?: string;
  /** Devuelve el motivo si no vale. `byKeyboard`: se confirmó con Enter, no al salir del campo. */
  onCommit: Commit;
  onDone(byKeyboard: boolean): void;
}

/** Campo para escribir un nombre en su sitio: Enter o salir confirma; Escape cancela. */
export function NameInput({ label, value, hint, onCommit, onDone }: InputProps) {
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string>();
  const input = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    // Con grupos ("fondo/principal") se selecciona la última parte: lo normal es cambiar solo esa.
    input.current!.focus();
    input.current!.setSelectionRange(value.lastIndexOf("/") + 1, value.length);
    input.current!.scrollIntoView({ block: "nearest" });
  }, [value]);

  const commit = (byKeyboard: boolean) => {
    const problem = draft.trim() === value ? undefined : onCommit(draft, byKeyboard);
    if (problem) setError(problem);
    else onDone(byKeyboard);
  };

  return (
    <div className="min-w-0 flex-1">
      <input
        ref={input}
        aria-label={label}
        aria-invalid={error ? true : undefined}
        data-draft={draft.trim() !== value || undefined}
        autoComplete="off"
        spellCheck={false}
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          setError(undefined);
        }}
        onBlur={() => commit(false)}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit(true);
          if (e.key === "Escape") onDone(true);
        }}
        className={`h-8 w-full rounded-xs border bg-primary px-2 text-sm font-normal text-default ${focusRing} ${error ? "border-error" : "border-default"}`}
      />
      {error ? (
        <p role="alert" className="px-2 py-1 text-xs font-normal whitespace-normal text-error">
          {error}
        </p>
      ) : (
        hint && <p className="px-2 py-1 text-xs font-normal whitespace-normal text-secondary">{hint}</p>
      )}
    </div>
  );
}

interface Props {
  /** Único en la página: identifica el elemento mientras se nombra y recupera el foco al acabar. */
  id: string;
  naming: Naming;
  label: string;
  value: string;
  hint?: string;
  onCommit: Commit;
  /** Con acción propia, un clic la hace y para renombrar se usa doble clic o F2. Sin ella, basta un clic. */
  onSelect?(): void;
  current?: boolean;
  title?: string;
  className?: string;
  children: ReactNode;
}

/** Botón cuyo nombre se cambia en el propio elemento. */
export function Nameable({ id, naming, label, value, hint, onCommit, onSelect, current, title, className = "", children }: Props) {
  if (naming.current === id)
    return (
      <NameInput
        label={label}
        value={value}
        hint={hint}
        onCommit={onCommit}
        onDone={(byKeyboard) => {
          naming.end(id);
          if (byKeyboard) focusLater(() => document.getElementById(id));
        }}
      />
    );
  const rename = () => naming.start(id);
  return (
    <button
      id={id}
      type="button"
      title={title}
      aria-label={onSelect ? undefined : `${label}: ${value}. Renombrar`}
      aria-current={current ? "true" : undefined}
      aria-keyshortcuts="F2"
      onClick={onSelect ?? rename}
      onDoubleClick={onSelect && rename}
      onKeyDown={(e) => {
        if (e.key === "F2") rename();
      }}
      className={`min-w-0 flex-1 rounded-xs text-left text-sm ${onSelect ? "cursor-pointer" : "cursor-text"} ${focusRing} ${className}`}
    >
      {children}
    </button>
  );
}
