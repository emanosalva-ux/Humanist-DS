import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { tokensApi } from "./server/plugin";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Gestor de tokens: herramienta interna, solo en local (`npm run tokens`).
export default defineConfig({
  root: here("."),
  cacheDir: here("../../node_modules/.vite-tokens"),
  plugins: [react(), tailwindcss(), tokensApi(here("./proyectos"), here("./salida"), here("../.."))],
  server: {
    host: "localhost",
    port: 6100,
    strictPort: true,
    fs: { allow: [here("../..")] },
    // Guardar o exportar un proyecto no debe recargar la página.
    watch: { ignored: ["**/proyectos/**", "**/salida/**"] },
  },
});
