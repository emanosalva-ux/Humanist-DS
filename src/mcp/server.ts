/**
 * Servidor MCP de Humanist DS por stdio. Se compila a mcp/server.js con
 * `npm run build:mcp`; ese archivo es el que se instala con el paquete.
 *
 * Lee theme.css y las páginas .mdx del propio paquete en cada consulta, así
 * que siempre responde con la versión instalada.
 */
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { handleLine } from "./protocol";

// mcp/server.js → raíz del paquete.
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const version = (JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string }).version;

const rl = createInterface({ input: process.stdin });
rl.on("line", (line) => {
  const response = handleLine({ root, version }, line);
  if (response) process.stdout.write(JSON.stringify(response) + "\n");
});
rl.on("close", () => process.exit(0));
