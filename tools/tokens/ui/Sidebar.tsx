import { useState, type ReactNode } from "react";
import type { Collection, Project } from "../core/model";
import * as op from "../core/operations";
import { focusContent, focusLater, focusRing, IconButton } from "./controls";
import type { ConfirmRequest } from "./dialogs";
import { allGroups, countTokens, groupOf, leafOf } from "./filter";
import { Menu, openRowMenu, type MenuItem } from "./Menu";
import { Nameable, type Naming } from "./Nameable";
import type { Run } from "./useProject";

interface Props {
  project: Project;
  current?: Collection;
  /** Grupo que se muestra. "" son todos. */
  group: string;
  naming: Naming;
  onSelect(id: string): void;
  onGroup(group: string): void;
  onNewCollection(): void;
  run: Run;
  confirm(request: ConfirmRequest): void;
}

export const collectionKey = (id: string) => `coleccion:${id}`;
const groupKey = (group: string) => `grupo:${group}`;

const ITEM = "flex h-8 w-full items-center justify-between gap-2 px-2";
const LOOK = (active: boolean) =>
  active ? "bg-primary-selected font-bold text-caption-selected" : "text-default hover:bg-primary-hover";

function Label({ text, count }: { text: string; count: number }) {
  return (
    <>
      <span className="truncate">{text}</span>
      <span className="font-normal text-secondary group-focus-within/row:opacity-0 group-hover/row:opacity-0">{count}</span>
    </>
  );
}

/** Fila con su menú: aparece en el sitio del contador al pasar el ratón o llegar con el teclado. */
function Row({ menu, items, children }: { menu: string; items: MenuItem[]; children: ReactNode }) {
  return (
    <li className="group/row relative" onContextMenu={openRowMenu}>
      {children}
      <Menu
        label={menu}
        items={items}
        className="absolute top-0 right-0 opacity-0 group-focus-within/row:opacity-100 group-hover/row:opacity-100"
      />
    </li>
  );
}

export function Sidebar({ project, current, group, naming, onSelect, onGroup, onNewCollection, run, confirm }: Props) {
  const [folded, setFolded] = useState(false);
  const groups = current ? allGroups(current) : [];
  const nested = groups.some((g) => g.includes("/"));
  const keepColor = "Los tokens de otras partes que los usan conservarán su color actual.";

  const remove: Run = (operation) => {
    const problem = run(operation);
    if (!problem) focusContent();
    return problem;
  };

  const countIn = (g: string) => current!.tokens.filter((t) => t.path.startsWith(`${g}/`)).length;

  return (
    <nav aria-label="Colecciones y grupos" className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <section className="p-2">
        <div className="flex h-10 items-center justify-between pl-2">
          <h2 className="text-sm font-bold text-default">Colecciones</h2>
          <IconButton label="Crear colección" onClick={onNewCollection}>
            +
          </IconButton>
        </div>
        <ul>
          {project.collections.map((c, i) => (
            <Row
              key={c.id}
              menu={`Acciones de la colección ${c.name}`}
              items={[
                { label: "Renombrar", run: () => naming.start(collectionKey(c.id)) },
                { label: "Subir", hidden: i === 0, run: () => void run((p) => op.moveCollection(p, c.id, i - 1)) },
                {
                  label: "Bajar",
                  hidden: i === project.collections.length - 1,
                  run: () => void run((p) => op.moveCollection(p, c.id, i + 1)),
                },
                {
                  label: "Eliminar",
                  destructive: true,
                  run: () =>
                    confirm({
                      title: `¿Eliminar la colección ${c.name}?`,
                      body: (
                        <p>
                          Se eliminará junto con {countTokens(c.tokens.length)}. {keepColor}
                        </p>
                      ),
                      submit: "Eliminar",
                      destructive: true,
                      onConfirm: () => remove((p) => op.removeCollection(p, c.id)),
                    }),
                },
              ]}
            >
              <Nameable
                id={collectionKey(c.id)}
                naming={naming}
                label="Nombre de la colección"
                value={c.name}
                title={c.name}
                current={c.id === current?.id}
                onSelect={() => onSelect(c.id)}
                onCommit={(name) => run((p) => op.renameCollection(p, c.id, name))}
                className={`${ITEM} ${LOOK(c.id === current?.id)}`}
              >
                <Label text={c.name} count={c.tokens.length} />
              </Nameable>
            </Row>
          ))}
        </ul>
      </section>

      {current && (
        <section className="border-t border-default p-2">
          <div className="flex h-10 items-center justify-between pl-2">
            <h2 className="text-sm font-bold text-default">Grupos</h2>
            {nested && (
              <IconButton
                label={folded ? "Mostrar los grupos interiores" : "Ocultar los grupos interiores"}
                aria-expanded={!folded}
                onClick={() => setFolded(!folded)}
              >
                {folded ? "▸" : "▾"}
              </IconButton>
            )}
          </div>
          <ul>
            <li>
              <button
                type="button"
                aria-current={group === "" ? "true" : undefined}
                onClick={() => onGroup("")}
                className={`${ITEM} cursor-pointer rounded-xs text-sm ${focusRing} ${LOOK(group === "")}`}
              >
                <span>Todos</span>
                <span className="font-normal text-secondary">{current.tokens.length}</span>
              </button>
            </li>
            {groups
              .filter((g) => !folded || !g.includes("/"))
              .map((g) => (
                <Row
                  key={g}
                  menu={`Acciones del grupo ${g}`}
                  items={[
                    { label: "Renombrar", run: () => naming.start(groupKey(g)) },
                    {
                      label: "Eliminar",
                      destructive: true,
                      run: () =>
                        confirm({
                          title: `¿Eliminar el grupo ${g}?`,
                          body: (
                            <p>
                              Se eliminará junto con {countTokens(countIn(g))}. {keepColor}
                            </p>
                          ),
                          submit: "Eliminar",
                          destructive: true,
                          onConfirm: () => remove((p) => op.removeGroup(p, current.id, g)),
                        }),
                    },
                  ]}
                >
                  {/* La sangría dice el nivel; el nombre completo queda en la ayuda. */}
                  <div style={{ paddingLeft: `calc(var(--spacing-3) * ${g.split("/").length})` }}>
                    <Nameable
                      id={groupKey(g)}
                      naming={naming}
                      label="Nombre del grupo"
                      value={leafOf(g)}
                      title={g}
                      current={g === group}
                      onSelect={() => onGroup(g)}
                      onCommit={(name, byKeyboard) => {
                        const parent = groupOf(g);
                        const next = (parent ? `${parent}/${name}` : name).split("/").map((s) => s.trim()).join("/");
                        const problem = run((p) => op.renameGroup(p, current.id, g, next));
                        if (problem) return problem;
                        if (`${group}/`.startsWith(`${g}/`)) onGroup(next + group.slice(g.length));
                        if (byKeyboard) focusLater(() => document.getElementById(groupKey(next)));
                        return undefined;
                      }}
                      className={`${ITEM} ${LOOK(g === group)}`}
                    >
                      <Label text={leafOf(g)} count={countIn(g)} />
                    </Nameable>
                  </div>
                </Row>
              ))}
          </ul>
        </section>
      )}
    </nav>
  );
}
