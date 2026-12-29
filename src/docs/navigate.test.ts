import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("enlaces de la documentación", () => {
  const files = readdirSync("src/docs").filter((f) => /\.tsx?$/.test(f) && !f.includes(".test."));

  // Asignar la dirección recarga Storybook y se pierde el modo elegido: para eso está navigateOnClick.
  it.each(files)("%s no recarga Storybook al navegar", (file) => {
    expect(readFileSync(`src/docs/${file}`, "utf8")).not.toMatch(/\btop!?\??\.location/);
  });
});
