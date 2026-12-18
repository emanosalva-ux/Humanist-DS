import { describe, expect, it } from "vitest";
import { compile } from "@tailwindcss/node";
import { fileURLToPath } from "node:url";
import { dimensionSizes, spaceLevels } from "./scales";

const STYLES = fileURLToPath(new URL("../styles/", import.meta.url));
const at = (steps: ReturnType<typeof spaceLevels>, n: number) => steps[n - 1]!.px;

describe("escalas de Figma (valores leídos del archivo)", () => {
  const space = spaceLevels();
  const dim = dimensionSizes();
  it("space/level-N", () => {
    expect(space).toHaveLength(85);
    expect([1, 2, 6, 7, 8, 11, 12, 13, 15, 85].map((n) => at(space, n))).toEqual([4, 8, 24, 32, 36, 48, 56, 64, 80, 640]);
  });
  it("dimension/size-N", () => {
    expect(dim).toHaveLength(187);
    const v = (n: number) => at(dim, n);
    expect([1, 2, 3, 6, 8, 9, 13, 14, 43, 46, 97, 111, 135, 187].map(v)).toEqual([1, 2, 4, 16, 24, 32, 48, 56, 288, 312, 720, 832, 1024, 1440]);
  });
});

describe("las escalas existen en Tailwind (no se crearon tokens nuevos)", () => {
  it("cada clase `w-*` y `p-*` se genera con el tema de Humanist", async () => {
    const steps = [...spaceLevels(), ...dimensionSizes()];
    const suffixes = [...new Set(steps.map((s) => s.cls))];
    const compiler = await compile(`@import "tailwindcss";\n@import "./theme.css";`, { base: STYLES, onDependency: () => {} });
    const out = compiler.build(suffixes.flatMap((s) => [`w-${s}`, `p-${s}`]));
    const esc = (c: string) => c.replace(/\./g, "\\.");
    const missing = suffixes.filter((s) => !out.includes(`.w-${esc(s)}`) || !out.includes(`.p-${esc(s)}`));
    expect(missing).toEqual([]);
    expect(out).toContain("--spacing");
  });
});
