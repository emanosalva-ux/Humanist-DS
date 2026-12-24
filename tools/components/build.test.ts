import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as source from "../../src/components/index";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const LIB = join(ROOT, "lib");

const read = (dir: string) =>
  Object.fromEntries(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => join(f.parentPath, f.name))
      .map((f) => [f.slice(dir.length + 1).replaceAll("\\", "/"), readFileSync(f, "utf8").replaceAll("\r\n", "\n")])
      .sort(),
  );

describe("lib (lo que se instala)", () => {
  // Si falla, lib/ no refleja src/components: corre `npm run build:components`.
  it("está al día con los componentes", () => {
    const out = mkdtempSync(join(tmpdir(), "humanist-lib-"));
    try {
      const run = spawnSync(process.execPath, [join(ROOT, "tools/components/build.mjs"), out], { encoding: "utf8" });
      expect(run.status, run.stderr).toBe(0);
      expect(read(out)).toEqual(read(LIB));
    } finally {
      rmSync(out, { recursive: true, force: true });
    }
  }, 60_000);

  it("exporta todos los componentes de src/components", async () => {
    const folders = readdirSync(join(ROOT, "src/components")).filter((n) => /^[A-Z]\w*$/.test(n));
    expect(Object.keys(source)).toEqual(expect.arrayContaining(folders));
    const lib = (await import(/* @vite-ignore */ new URL("../../lib/index.js", import.meta.url).href)) as object;
    expect(Object.keys(lib).sort()).toEqual(Object.keys(source).sort());
  });

  it("cada prop de los datos para agentes tiene descripción", () => {
    const list = JSON.parse(readFileSync(join(LIB, "components.json"), "utf8")) as { name: string; props: { name: string; description: string }[] }[];
    for (const c of list) {
      expect(c.props.length, c.name).toBeGreaterThan(0);
      for (const p of c.props) expect(p.description, `${c.name}.${p.name}`).not.toBe("");
    }
  });
});
