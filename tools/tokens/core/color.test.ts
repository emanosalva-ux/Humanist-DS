import { expect, it } from "vitest";
import { formatColor, parseColor } from "./color";

it("lee hex con y sin almohadilla, corto y con opacidad", () => {
  expect(parseColor("FFF")).toEqual({ hex: "#ffffff", alpha: 1 });
  expect(parseColor(" #20222680 ")).toEqual({ hex: "#202226", alpha: 0.5 });
  expect(parseColor("#f008")).toEqual({ hex: "#ff0000", alpha: 0.53 });
});

it.each(["#12", "rojo", "", "#12345", "#ggg"])("rechaza %j", (malo) => {
  expect(parseColor(malo)).toBeUndefined();
});

it("muestra la opacidad solo si no es total", () => {
  expect(formatColor({ hex: "#202226", alpha: 0.5 })).toBe("#202226 · 50%");
  expect(formatColor({ hex: "#202226", alpha: 1 })).toBe("#202226");
});
