import { expect, it } from "vitest";
import { freeName, nameError, slug } from "./names";

it("convierte un nombre en nombre de variable", () => {
  expect(slug("Fondo/Página 1")).toBe("fondo-pagina-1");
  expect(slug("  --a  b--  ")).toBe("a-b");
});

it("acepta nombres con grupos solo cuando se pide", () => {
  expect(nameError("fondo/principal", { path: true })).toBeUndefined();
  expect(nameError("a/b", { path: false })).toBeTruthy();
});

it.each(["", "  ", "/", "a//b", "a/", "$a", "a/$b", "a.b", "{a}", "¿?", "a/¿?"])("rechaza %j", (malo) => {
  expect(nameError(malo, { path: true })).toBeTruthy();
});

it("busca un nombre libre", () => {
  expect(freeName("Modo", [])).toBe("Modo");
  expect(freeName("Modo", ["modo", "Modo 2"])).toBe("Modo 3");
});
