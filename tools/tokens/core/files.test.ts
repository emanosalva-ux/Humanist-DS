import { expect, it } from "vitest";
import { freeFile, isValidFile } from "./files";

it("da un nombre de archivo libre y válido", () => {
  expect(freeFile("Mi Página", [])).toBe("mi-pagina");
  expect(freeFile("a", ["a", "a-2"])).toBe("a-3");
  expect(freeFile("¿?", [])).toBe("proyecto");
  for (const name of ["con", "mi_tema", "x".repeat(200), "_"]) expect(isValidFile(freeFile(name, [])), name).toBe(true);
});
