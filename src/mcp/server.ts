/**
 * Servidor MCP de Humanist por stdio. Se compila a mcp/server.js con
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
const pending = new Set<Promise<void>>();
rl.on("line", (line) => {
  const answer = Promise.resolve(handleLine({ root, version }, line)).then((response) => {
    if (response) process.stdout.write(JSON.stringify(response) + "\n");
    pending.delete(answer);
  });
  pending.add(answer);
});
rl.on("close", () => void Promise.all(pending).then(() => process.exit(0)));
