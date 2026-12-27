import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ACCESSIBILITY_NOTES } from "./accessibility-notes";

it("las páginas usan todos los ejemplos, y cada uno tiene su texto", () => {
  const files = ["foundations/Accessibility", "patterns/SkeletonLoading"];
  const page = files.map((f) => readFileSync(`src/stories/${f}.mdx`, "utf8")).join("\n");
  const used = [...page.matchAll(/<AccessibilityExample of="(\w+)" \/>/g)].map((m) => m[1]);
  expect(used.sort()).toEqual(Object.keys(ACCESSIBILITY_NOTES).sort());
});
