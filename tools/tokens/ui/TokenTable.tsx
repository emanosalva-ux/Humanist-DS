import { useMemo, useState } from "react";
import { formatColor } from "../core/color";
import type { Collection, Mode, Project, Token } from "../core/model";
import * as op from "../core/operations";
import { findUsages, indexTokens, matchingMode, resolveValue } from "../core/resolve";
import { focusContent, focusLater, focusRing, IconButton } from "./controls";
import type { ConfirmRequest } from "./dialogs";
import { countTokens, groupTokens, leafOf, type TokenGroup } from "./filter";
import { Menu, openRowMenu } from "./Menu";
import { Nameable, type Naming } from "./Nameable";
import { Swatch } from "./Swatch";
import type { Run } from "./useProject";
import { ValueEditor } from "./ValueEditor";

interface Props {
  project: Project;
  collection: Collection;
  group: string;
  query: string;
  naming: Naming;
  onNewMode(): void;
  /** Un token renombrado ha salido del grupo que se muestra. */
  onLeaveGroup(): void;
  run: Run;
  confirm(request: ConfirmRequest): void;
}

export const tokenKey = (id: string) => `token:${id}`;
export const modeKey = (id: string) => `modo:${id}`;

const CELL = "border-r border-default p-1 align-top";
const FIRST = `${CELL} sticky left-0 z-1 bg-primary text-left font-normal`;
const LAST = "sticky right-0 z-1 border-l border-default bg-primary p-1 align-top";

export function TokenTable({ project, collection, group, query, naming, onNewMode, onLeaveGroup, run, confirm }: Props) {
  const [editing, setEditing] = useState<{ tokenId: string; modeId: string; anchor: HTMLElement }>();
  const index = useMemo(() => indexTokens(project), [project]);
  const groups = useMemo(() => groupTokens(collection, query, group), [collection, query, group]);
  const { modes } = collection;

  const editToken = collection.tokens.find((t) => t.id === editing?.tokenId);
  const editMode = modes.find((m) => m.id === editing?.modeId);

  const removeToken = (t: Token) => {
    const remove = () => {
      const problem = run((p) => op.removeToken(p, t.id));
      if (!problem) focusContent();
      return problem;
    };
    const usages = findUsages(project, t.id);
    if (!usages.length) return void remove(); // se puede deshacer
    confirm({
      title: `¿Eliminar ${t.path}?`,
      body: (
        <>
          <p>Los tokens que lo usan conservarán su color actual:</p>
          <ul className="scroll-list list-disc overflow-y-auto pl-5">
            {usages.map((u) => (
              <li key={u.token.id + u.mode.id}>
                {u.collection.name} / {u.token.path} ({u.mode.name})
              </li>
            ))}
          </ul>
        </>
      ),
      submit: "Eliminar",
      destructive: true,
      onConfirm: remove,
    });
  };

  const removeMode = (m: Mode) =>
    confirm({
      title: `¿Eliminar el modo ${m.name}?`,
      body: (
        <p>
          Se eliminará su valor en {countTokens(collection.tokens.length)}. Las referencias que lo usaban pasarán al
          primer modo de {collection.name}.
        </p>
      ),
      submit: "Eliminar",
      destructive: true,
      onConfirm: () => {
        const problem = run((p) => op.removeMode(p, collection.id, m.id));
        if (!problem) focusContent();
        return problem;
      },
    });

  const header = (m: Mode) => {
    const linked = project.collections.some((c) => c.id !== collection.id && matchingMode(c, m.name));
    return (
      <th key={m.id} scope="col" className={`${CELL} text-left font-bold`} onContextMenu={openRowMenu}>
        <span className="flex items-start gap-1">
          <Nameable
            id={modeKey(m.id)}
            naming={naming}
            label="Nombre del modo"
            value={m.name}
            hint={linked ? "Otras colecciones buscan este modo por su nombre. Si cambia, algunos colores pueden cambiar." : undefined}
            onCommit={(name) => run((p) => op.renameMode(p, collection.id, m.id, name))}
            className="h-8 truncate px-2 font-bold text-default hover:bg-primary-hover"
          >
            {m.name}
          </Nameable>
          <Menu
            label={`Acciones del modo ${m.name}`}
            items={[
              { label: "Renombrar", run: () => naming.start(modeKey(m.id)) },
              { label: "Eliminar", destructive: true, hidden: modes.length === 1, run: () => removeMode(m) },
            ]}
          />
        </span>
      </th>
    );
  };

  const row = (t: Token, { tokens }: TokenGroup) => {
    // Subir y bajar cambian el sitio con el vecino que se ve en el mismo grupo.
    const at = tokens.indexOf(t);
    const swapWith = (other: Token | undefined, anchor: HTMLElement) => {
      const to = other ? collection.tokens.indexOf(other) : -1;
      if (to >= 0) run((p) => op.moveToken(p, t.id, to));
      focusLater(() => anchor);
    };
    return (
      <tr key={t.id} onContextMenu={openRowMenu}>
        <th scope="row" className={FIRST}>
          <span className="flex">
            <Nameable
              id={tokenKey(t.id)}
              naming={naming}
              label="Nombre"
              value={t.path}
              title={t.path}
              onCommit={(path, byKeyboard) => {
                const problem = run((p) => op.renameToken(p, t.id, path));
                if (problem) return problem;
                if (group && !path.trim().startsWith(`${group}/`)) onLeaveGroup();
                // Al cambiar de grupo, la fila se vuelve a crear en otro sitio.
                if (byKeyboard) focusLater(() => document.getElementById(tokenKey(t.id)));
                return undefined;
              }}
              className="h-8 truncate px-3 text-default hover:bg-primary-hover"
            >
              {leafOf(t.path)}
            </Nameable>
          </span>
        </th>
        {modes.map((m) => {
          const value = t.values[m.id]!;
          const shown = resolveValue(project, value, m.name, index);
          const source = value.kind === "ref" ? index.get(value.tokenId)?.token.path : undefined;
          const text = source
            ? `${source}${value.alpha < 1 ? ` · ${Math.round(value.alpha * 100)}%` : ""}`
            : formatColor(shown);
          return (
            <td key={m.id} className={CELL}>
              <button
                type="button"
                aria-label={`${t.path} en ${m.name}: ${text}. Editar`}
                title={source ? `${text} (${formatColor(shown)})` : text}
                onClick={(e) => setEditing({ tokenId: t.id, modeId: m.id, anchor: e.currentTarget })}
                className={`flex h-8 w-full cursor-pointer items-center gap-2 rounded-xs px-2 text-sm hover:bg-primary-hover ${focusRing}`}
              >
                <Swatch color={shown} />
                <span className={`truncate ${source ? "rounded-xs border border-default px-1" : ""}`}>{text}</span>
              </button>
            </td>
          );
        })}
        <td />
        <td className={LAST}>
          <Menu
            label={`Acciones de ${t.path}`}
            items={[
              { label: "Renombrar", run: () => naming.start(tokenKey(t.id)) },
              { label: "Duplicar", run: () => void run((p) => op.duplicateToken(p, t.id)) },
              { label: "Subir", hidden: at === 0, run: (anchor) => swapWith(tokens[at - 1], anchor) },
              { label: "Bajar", hidden: at === tokens.length - 1, run: (anchor) => swapWith(tokens[at + 1], anchor) },
              { label: "Eliminar", destructive: true, run: () => removeToken(t) },
            ]}
          />
        </td>
      </tr>
    );
  };

  return (
    <>
      <table className="w-full table-fixed border-separate border-spacing-0 [&_td]:border-b [&_th]:border-b [&_td]:border-default [&_th]:border-default">
        <caption className="sr-only">Tokens de {collection.name}</caption>
        <colgroup>
          <col className="column" />
          {modes.map((m) => (
            <col key={m.id} className="column-mode" />
          ))}
          <col />
          <col className="w-10" />
        </colgroup>
        <thead className="sticky top-0 z-10 bg-primary">
          <tr className="text-sm text-default">
            <th scope="col" className={FIRST}>
              <span className="flex h-8 items-center px-3 font-bold">Nombre</span>
            </th>
            {modes.map(header)}
            <td />
            <td className={LAST}>
              <IconButton label="Crear modo" onClick={onNewMode}>
                +
              </IconButton>
            </td>
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.group}>
            {g.group && (
              <tr>
                <th scope="rowgroup" colSpan={modes.length + 3} className="text-left">
                  <span className="sticky left-0 inline-block px-4 pt-6 pb-3 text-sm font-bold text-default">
                    {g.group.replaceAll("/", " / ")}
                  </span>
                </th>
              </tr>
            )}
            {g.tokens.map((t) => row(t, g))}
          </tbody>
        ))}
      </table>
      {editing && editToken && editMode && (
        <ValueEditor
          project={project}
          token={editToken}
          mode={editMode}
          anchor={editing.anchor}
          onApply={(value) => run((p) => op.setValue(p, editToken.id, editMode.id, value))}
          onClose={() => setEditing(undefined)}
        />
      )}
    </>
  );
}
