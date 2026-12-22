import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { themeSource } from "../../../src/tokens/load-theme.node";
import { fromJson, toJson } from "../core/json";
import type { Project } from "../core/model";
import * as op from "../core/operations";
import { importTheme, planUpdate } from "../humanist/humanist";
import { createHumanist } from "./humanist";

let root: string;
let theme: string;
let bridge: ReturnType<typeof createHumanist>;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), "humanist-"));
  await mkdir(join(root, "src/styles"), { recursive: true });
  await mkdir(join(root, "src/docs"));
  theme = join(root, "src/styles/theme.css");
  await writeFile(theme, themeSource);
  await writeFile(join(root, "src/docs/a.tsx"), `<p className="hover:bg-surface p-2" />`);
  await writeFile(join(root, "src/docs/b.tsx"), `<p className="bg-surface-x my-bg-surface" />`);
  await writeFile(join(root, "src/docs/c.ts"), `const uso = { "background-surface": "x" }`);
  bridge = createHumanist(root, join(root, "salida"));
});
afterEach(() => rm(root, { recursive: true, force: true }));

const project = (): Project => {
  const r = importTheme(themeSource);
  if (!r.ok) throw new Error(r.error);
  return r.project;
};
const renamed = () => {
  const r = op.renameToken(project(), "--background-surface", "capa");
  if (!r.ok) throw new Error(r.error);
  return r.project;
};

it("aplica, guarda una copia del anterior y dice dónde queda el nombre antiguo", async () => {
  const { css, revision } = await bridge.read();
  expect(css).toBe(themeSource);
  const r = await bridge.apply(renamed(), revision);
  if (!r.ok) throw new Error("no aplicó");
  const written = await readFile(theme, "utf8");
  expect(written).toContain("--background-capa:");
  expect(await readFile(join(root, "salida/theme-anterior.css"), "utf8")).toBe(themeSource);
  expect(r.usages).toEqual([{ name: "background-surface", files: ["src/docs/a.tsx", "src/docs/c.ts"] }]);
  const opened = fromJson(toJson(r.project));
  const again = opened.ok ? planUpdate(written, opened.project) : undefined;
  expect(again).toMatchObject({ ok: true, changes: [] });
});

it("no escribe si theme.css cambió después de revisarlo, ni si hay errores", async () => {
  const { revision } = await bridge.read();
  await writeFile(theme, themeSource + "\n");
  expect(await bridge.apply(renamed(), revision)).toEqual({ ok: false, status: 409, error: expect.any(String) });
  expect(await readFile(theme, "utf8")).toBe(themeSource + "\n");
  const now = await bridge.read();
  expect(await bridge.apply({ name: "x", collections: [] }, now.revision)).toMatchObject({ ok: false, status: 400 });
});
