import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Los mismos tests que `npm test`, sin cargar Storybook: su configuración usa tokens por su nombre y
// un renombre a medias la rompe, con lo que no se llegaría a saber qué tests fallan.
export default defineConfig({
  test: {
    root: fileURLToPath(new URL("../../..", import.meta.url)),
    environment: "node",
    include: ["src/**/*.test.ts", "tools/**/*.test.ts"],
  },
});
