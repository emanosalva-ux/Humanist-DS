import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { copy } from "./index";

const read = (path: string) => readFileSync(new URL(`../stories/${path}`, import.meta.url), "utf8");
const entries = Object.entries(copy).flatMap(([group, texts]) =>
  Object.entries(texts).map(([name, text]) => [`copy.${group}.${name}`, text] as const),
);

describe("copy", () => {
  it("la tabla de Foundations/Copy tiene los mismos nombres y textos", () => {
    const rows = [...read("foundations/Copy.mdx").matchAll(/^\| `(copy\.[\w.]+)` \| (.+?) \| .+ \|$/gm)].map((m) => [m[1], m[2]]);
    expect(rows).toEqual(entries);
  });
});
