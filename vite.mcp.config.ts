import { defineConfig } from "vite";

// Compila, cada uno a un solo archivo de Node, el servidor MCP (mcp/server.js) y, con `--mode check`, el comando
// humanist-check (check/cli.js). Se suben al repo porque el paquete se instala desde GitHub, sin paso de build.
export default defineConfig(({ mode }) => {
  const [src, dir, file] = mode === "check" ? ["check", "check", "cli.js"] : ["mcp", "mcp", "server.js"];
  return {
    publicDir: false,
    build: {
      ssr: `src/${src}/${file.replace(".js", ".ts")}`,
      outDir: dir,
      emptyOutDir: true,
      target: "node22",
      minify: false,
      rollupOptions: {
        output: {
          entryFileNames: file,
          codeSplitting: false,
          banner: `#!/usr/bin/env node\n// Generado por \`npm run build:mcp\` desde src/${src}. No lo edites a mano.`,
        },
      },
    },
  };
});
