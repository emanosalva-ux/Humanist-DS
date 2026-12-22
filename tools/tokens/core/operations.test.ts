import { expect, it } from "vitest";
import { color, fixture, ref } from "./fixture";
import { push, redo, startHistory, undo } from "./history";
import { createProject, type Project } from "./model";
import * as op from "./operations";

const token = (p: Project, id: string) => p.collections.flatMap((c) => c.tokens).find((t) => t.id === id);
const done = (r: op.Result): Project => {
  if (!r.ok) throw new Error(r.error);
  return r.project;
};
const error = (r: op.Result): string => (r.ok ? "" : r.error);
const paths = (p: Project, collection: number) => p.collections[collection]!.tokens.map((t) => t.path);

function freeze<T>(o: T): T {
  if (o && typeof o === "object") Object.values(Object.freeze(o)).forEach(freeze);
  return o;
}

it("ninguna operación modifica el proyecto que recibe", () => {
  const p = freeze(fixture());
  for (const r of [
    op.renameProject(p, "Otro"),
    op.addCollection(p, "Nueva"),
    op.renameCollection(p, "roles", "Uso"),
    op.moveCollection(p, "roles", 0),
    op.removeCollection(p, "paleta"),
    op.addMode(p, "roles", "Alto contraste"),
    op.renameMode(p, "roles", "claro", "Día"),
    op.removeMode(p, "roles", "oscuro"),
    op.addToken(p, "roles", "texto/normal"),
    op.renameToken(p, "principal", "fondo/base"),
    op.duplicateToken(p, "principal"),
    op.moveToken(p, "tarjeta", 0),
    op.setValue(p, "principal", "claro", color("#000000")),
    op.removeToken(p, "g50"),
    op.renameGroup(p, "roles", "fondo", "superficie"),
    op.removeGroup(p, "paleta", "gris"),
  ])
    expect(r.ok, error(r)).toBe(true);
  expect(p).toEqual(fixture());
});

it("construye un sistema desde cero", () => {
  let p = done(op.addCollection(createProject("Nuevo"), "Marca"));
  const c = p.collections[0]!;
  expect(c.modes.map((m) => m.name)).toEqual(["Valor"]);
  p = done(op.addToken(p, c.id, "azul"));
  expect(p.collections[0]!.tokens[0]!.values).toEqual({ [c.modes[0]!.id]: color("#000000") });
});

it("rechaza nombres repetidos aunque cambien mayúsculas o tildes", () => {
  const p = done(op.addToken(fixture(), "roles", "fondo/Página"));
  expect(error(op.addToken(p, "roles", "Fondo/pagina"))).toContain("fondo/Página");
});

it("rechaza ser token y grupo a la vez", () => {
  expect(op.addToken(fixture(), "roles", "fondo").ok).toBe(false);
  expect(op.addToken(fixture(), "roles", "fondo/principal/suave").ok).toBe(false);
});

it("permite el mismo nombre en colecciones distintas", () => {
  expect(op.addToken(fixture(), "paleta", "fondo/principal").ok).toBe(true);
});

it("rechaza colecciones y modos repetidos o sin nombre", () => {
  expect(op.addCollection(fixture(), "roles").ok).toBe(false);
  expect(op.addCollection(fixture(), "a/b").ok).toBe(false);
  expect(op.addMode(fixture(), "roles", "CLARO").ok).toBe(false);
  expect(op.renameMode(fixture(), "roles", "claro", " ").ok).toBe(false);
  expect(op.renameProject(fixture(), " ").ok).toBe(false);
});

it("un modo nuevo copia los valores del primero", () => {
  const p = done(op.addMode(fixture(), "roles", "Alto contraste"));
  const id = p.collections[1]!.modes[2]!.id;
  expect(token(p, "principal")!.values[id]).toEqual(ref("g50"));
});

it("no permite eliminar el único modo de una colección", () => {
  expect(op.removeMode(fixture(), "paleta", "valor").ok).toBe(false);
  const p = done(op.removeMode(fixture(), "roles", "oscuro"));
  expect(Object.keys(token(p, "principal")!.values)).toEqual(["claro"]);
});

it("renombrar un token conserva las referencias", () => {
  const p = done(op.renameToken(fixture(), "g50", "neutro/claro"));
  expect(token(p, "principal")!.values.claro).toEqual(ref("g50"));
});

it("eliminar un token en uso deja su color en quien lo usaba", () => {
  const p = done(op.removeToken(fixture(), "principal"));
  expect(token(p, "tarjeta")!.values.oscuro).toEqual(color("#202226", 0.5));
});

it("eliminar una colección o un grupo hace lo mismo con sus referencias", () => {
  for (const r of [op.removeCollection(fixture(), "paleta"), op.removeGroup(fixture(), "paleta", "gris")]) {
    expect(token(done(r), "principal")!.values).toEqual({ claro: color("#fafafa"), oscuro: color("#202226") });
    // Este apunta a "principal", que sigue existiendo: la referencia se conserva.
    expect(token(done(r), "tarjeta")!.values.oscuro).toEqual(ref("principal", 0.5));
  }
});

it("eliminar varios tokens encadenados conserva el color final", () => {
  let p = done(op.addToken(fixture(), "paleta", "marca"));
  const marca = p.collections[0]!.tokens[2]!.id;
  p = done(op.setValue(p, "g50", "valor", ref("g900")));
  p = done(op.setValue(p, marca, "valor", ref("g50")));
  p = done(op.removeGroup(p, "paleta", "gris"));
  expect(token(p, marca)!.values.valor).toEqual(color("#202226"));
});

it("setValue rechaza un ciclo", () => {
  expect(error(op.setValue(fixture(), "principal", "oscuro", ref("tarjeta")))).toContain("circular");
});

it("renameMode rechaza un cambio que crea un ciclo", () => {
  let p = done(op.addCollection(fixture(), "Otra"));
  const otra = p.collections[2]!;
  p = done(op.addMode(p, otra.id, "Noche"));
  p = done(op.addToken(p, otra.id, "x"));
  const x = p.collections[2]!.tokens[0]!.id;
  const noche = p.collections[2]!.modes[1]!.id;
  p = done(op.setValue(p, "principal", "oscuro", ref(x))); // en Oscuro usa el primer modo de Otra
  p = done(op.setValue(p, x, noche, ref("principal"))); // en Noche usa Claro: aún no hay ciclo
  expect(op.renameMode(p, otra.id, noche, "Oscuro").ok).toBe(false);
});

it("duplica debajo y con un nombre libre", () => {
  let p = done(op.duplicateToken(fixture(), "principal"));
  p = done(op.duplicateToken(p, "principal"));
  expect(paths(p, 1)).toEqual(["fondo/principal", "fondo/principal copia 2", "fondo/principal copia", "fondo/tarjeta"]);
});

it("mueve tokens y colecciones", () => {
  expect(paths(done(op.moveToken(fixture(), "tarjeta", 0)), 1)).toEqual(["fondo/tarjeta", "fondo/principal"]);
  expect(done(op.moveCollection(fixture(), "roles", 0)).collections[0]!.id).toBe("roles");
});

it("renameGroup mueve todos sus tokens y rechaza choques", () => {
  expect(paths(done(op.renameGroup(fixture(), "roles", "fondo", "capa/base")), 1)).toEqual([
    "capa/base/principal",
    "capa/base/tarjeta",
  ]);
  const p = done(op.addToken(fixture(), "roles", "texto/principal"));
  expect(op.renameGroup(p, "roles", "texto", "fondo").ok).toBe(false);
});

it("deshace y rehace, y un cambio nuevo vacía lo rehecho", () => {
  const a = fixture();
  const b = done(op.renameProject(a, "B"));
  const c = done(op.renameProject(a, "C"));
  let h = push(startHistory(a), b);
  h = undo(h);
  expect(h.present).toBe(a);
  expect(redo(h).present).toBe(b);
  h = push(h, c);
  expect(redo(h).present).toBe(c);
  expect(undo(undo(h)).present).toBe(a);
  for (let i = 0; i < 300; i++) h = push(h, done(op.renameProject(a, `n${i}`)));
  expect(h.past.length).toBe(200);
});

it("al eliminar conserva el color aunque se llegue a él por una colección sin ese modo", () => {
  // uso.Oscuro → puente (un solo modo) → principal.Oscuro. El puente no puede guardar los dos colores.
  let p = done(op.addToken(fixture(), "paleta", "puente"));
  const puente = p.collections[0]!.tokens[2]!.id;
  p = done(op.setValue(p, puente, "valor", ref("principal")));
  p = done(op.addToken(p, "roles", "uso"));
  const uso = p.collections[1]!.tokens[2]!.id;
  p = done(op.setValue(p, uso, "claro", ref(puente)));
  p = done(op.setValue(p, uso, "oscuro", ref(puente)));
  p = done(op.addToken(p, "roles", "final"));
  const final = p.collections[1]!.tokens[3]!.id;
  p = done(op.setValue(p, final, "oscuro", ref(uso)));

  const after = done(op.removeToken(p, "principal"));
  expect(token(after, uso)!.values).toEqual({ claro: ref(puente), oscuro: color("#202226") });
  expect(token(after, final)!.values.oscuro).toEqual(ref(uso)); // no hace falta soltarla
});
