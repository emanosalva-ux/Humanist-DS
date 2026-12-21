import { defineConfig } from "vite";

// Compila el servidor MCP (src/mcp) a un solo archivo de Node: mcp/server.js.
// Se sube al repo porque el paquete se instala desde GitHub, sin paso de build.
export default defineConfig({
  publicDir: false,
  build: {
    ssr: "src/mcp/server.ts",
    outDir: "mcp",
    emptyOutDir: true,
    target: "node22",
    minify: false,
    rollupOptions: {
      output: {
        entryFileNames: "server.js",
        banner: "#!/usr/bin/env node\n// Generado por `npm run build:mcp` desde src/mcp. No lo edites a mano.",
      },
    },
  },
});
