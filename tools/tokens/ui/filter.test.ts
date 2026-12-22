import { expect, it } from "vitest";
import { fixture } from "../core/fixture";
import { allGroups, groupTokens } from "./filter";

const view = (query: string, collection = 1) => {
  const c = fixture().collections[collection]!;
  c.tokens.push(
    { ...c.tokens[0]!, id: "p", path: "texto/título/Página" },
    { ...c.tokens[0]!, id: "s", path: "suelto" },
    { ...c.tokens[0]!, id: "q", path: "fondo/último" },
  );
  return groupTokens(c, query).map((g) => [g.group, g.tokens.map((t) => t.path)]);
};

it("agrupa por todo lo anterior al último / y respeta el orden", () => {
  expect(view("")).toEqual([
    ["fondo", ["fondo/principal", "fondo/tarjeta", "fondo/último"]],
    ["texto/título", ["texto/título/Página"]],
    ["", ["suelto"]],
  ]);
});

it("busca sin distinguir mayúsculas ni tildes, por nombre y hex", () => {
  expect(view(" PAGINA ")).toEqual([["texto/título", ["texto/título/Página"]]]);
  expect(view("#FFFFFF")).toEqual([["fondo", ["fondo/tarjeta"]]]);
  expect(view("202226", 0)).toEqual([["gris", ["gris/900"]]]);
  expect(view("nada")).toEqual([]);
});

it("lista también los grupos que solo contienen otros grupos", () => {
  const c = fixture().collections[1]!;
  c.tokens = ["a/x/uno", "b/dos", "a/y/tres", "suelto"].map((path, i) => ({ ...c.tokens[0]!, id: String(i), path }));
  expect(allGroups(c)).toEqual(["a", "a/x", "a/y", "b"]);
});

it("muestra solo un grupo, con los que contiene", () => {
  const c = fixture().collections[1]!;
  c.tokens = ["a/x/uno", "ab/dos", "a/tres", "suelto"].map((path, i) => ({ ...c.tokens[0]!, id: String(i), path }));
  expect(groupTokens(c, "", "a").map((g) => g.group)).toEqual(["a/x", "a"]);
  expect(groupTokens(c, "dos", "a")).toEqual([]);
});
