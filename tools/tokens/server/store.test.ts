import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { isValidFile } from "../core/files";
import { toJson } from "../core/json";
import { createProject } from "../core/model";
import { createStore, type Stored } from "./store";

let base: string;
let dir: string;
beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), "tokens-"));
  dir = join(base, "proyectos"); // aún no existe: la crea el primer guardado
});
afterEach(() => rm(base, { recursive: true, force: true }));

const a = toJson(createProject("A"));
const b = toJson(createProject("B"));

it("escribe, lista y lee un proyecto", async () => {
  const store = createStore(dir);
  expect(await store.list()).toEqual([]);
  expect(await store.read("a")).toBeUndefined();
  const saved = (await store.write("a", a, null)) as Stored;
  expect(await store.list()).toEqual([{ file: "a", name: "A" }]);
  expect(await store.read("a")).toEqual(saved);
  await store.write("a", b, saved.revision);
  expect((await store.read("a"))!.json).toBe(b);
  expect(await readdir(dir)).toEqual(["a.json"]); // sin restos temporales
});

it("con una revisión antigua no toca el archivo", async () => {
  const store = createStore(dir);
  const first = (await store.write("a", a, null)) as Stored;
  await store.write("a", b, first.revision);
  expect(await store.write("a", a, first.revision)).toBe("conflict");
  expect(await readFile(join(dir, "a.json"), "utf8")).toBe(b);
});

it("un archivo nuevo no pisa uno existente", async () => {
  const store = createStore(dir);
  await store.write("a", a, null);
  expect(await store.write("a", b, null)).toBe("conflict");
});

it("si dos guardan a la vez, solo entra uno", async () => {
  const store = createStore(dir);
  const { revision } = (await store.write("a", a, null)) as Stored;
  const results = await Promise.all([store.write("a", b, revision), store.write("a", b + " ", revision)]);
  expect(results.filter((r) => r === "conflict").length).toBe(1);
});

it.each(["../x", "a/b", "a\\b", "", "con", "nul", "com1", "A", "a.json", "a".repeat(61)])("rechaza %j", async (file) => {
  expect(isValidFile(file)).toBe(false);
  await expect(createStore(dir).read(file)).rejects.toThrow();
  await expect(createStore(dir).write(file, a, null)).rejects.toThrow();
});

it("un JSON dañado aparece en la lista con su error", async () => {
  await mkdir(dir);
  await writeFile(join(dir, "roto.json"), "{");
  await writeFile(join(dir, "notas.txt"), "x");
  const list = await createStore(dir).list();
  expect(list).toEqual([{ file: "roto", name: "roto", error: expect.stringContaining("JSON") }]);
});
