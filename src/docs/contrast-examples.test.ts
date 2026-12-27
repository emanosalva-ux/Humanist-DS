import { expect, it } from "vitest";
import { MIN } from "../tokens/contrast-pairs";
import { model } from "../tokens/load-theme.node";
import { CONTRAST_EXAMPLE, exampleRatio } from "./contrast-examples";

it.each(["light", "dark"] as const)("ejemplo de contraste de Accessibility: el correcto llega al mínimo y el otro no, en %s", (mode) => {
  const { good, bad, min } = CONTRAST_EXAMPLE;
  expect(exampleRatio(good, mode, model), good).toBeGreaterThanOrEqual(min);
  expect(exampleRatio(bad, mode, model), bad).toBeLessThan(min);
});

it.each(["light", "dark"] as const)("ejemplo del icono de Accessibility: el correcto llega a 3:1 y el otro no, en %s", (mode) => {
  expect(exampleRatio("foreground-success", mode, model)).toBeGreaterThanOrEqual(MIN.ui);
  expect(exampleRatio("foreground-disabled", mode, model)).toBeLessThan(MIN.ui);
});
