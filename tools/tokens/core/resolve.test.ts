import { expect, it } from "vitest";
import { color, fixture, ref } from "./fixture";
import type { Project } from "./model";
import { findCycle, findUsages, resolveValue } from "./resolve";

const token = (p: Project, id: string) => p.collections.flatMap((c) => c.tokens).find((t) => t.id === id)!;

it("sigue una referencia a una colección con otros modos", () => {
  const p = fixture();
  expect(resolveValue(p, token(p, "principal").values.oscuro!, "Oscuro")).toEqual({ hex: "#202226", alpha: 1 });
});

it("busca el modo original tras pasar por una colección sin él", () => {
  const p = fixture();
  token(p, "g50").values.valor = ref("tarjeta");
  token(p, "tarjeta").values.oscuro = color("#111111");
  expect(resolveValue(p, ref("g50"), "Oscuro").hex).toBe("#111111");
  expect(resolveValue(p, ref("g50"), "Claro").hex).toBe("#ffffff");
});

it("multiplica las opacidades", () => {
  const p = fixture();
  token(p, "g900").values.valor = color("#202226", 0.5);
  expect(resolveValue(p, ref("g900", 0.5), "Oscuro")).toEqual({ hex: "#202226", alpha: 0.25 });
});

it("detecta ciclos directos e indirectos", () => {
  const propio = fixture();
  token(propio, "principal").values.claro = ref("principal");
  expect(findCycle(propio)?.id).toBe("principal");

  const doble = fixture();
  token(doble, "principal").values.oscuro = ref("tarjeta");
  expect(findCycle(doble)).toBeDefined();
});

it("no confunde con un ciclo dos referencias cruzadas en modos distintos", () => {
  const p = fixture(); // tarjeta.Oscuro → principal
  token(p, "principal").values.claro = ref("tarjeta");
  expect(findCycle(p)).toBeUndefined();
});

it("devuelve cada token y modo que usa otro", () => {
  const usos = findUsages(fixture(), "principal");
  expect(usos.map((u) => [u.token.id, u.collection.name, u.mode.name])).toEqual([["tarjeta", "Roles", "Oscuro"]]);
});

it("enlaza los modos aunque cambien mayúsculas o tildes", () => {
  const p = fixture();
  p.collections[1]!.modes[1]!.name = "oscuro";
  expect(resolveValue(p, ref("principal"), "Oscuro").hex).toBe("#202226");
});
