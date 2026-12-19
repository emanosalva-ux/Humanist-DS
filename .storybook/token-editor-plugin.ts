import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { Plugin } from "vite";
import { applyTokenChanges, type TokenChange } from "../src/tokens/edit-theme.ts";

export const TOKENS_ENDPOINT = "/__humanist/tokens";

/**
 * Endpoint SOLO de desarrollo (`storybook dev`) para el editor de tokens
 * (Tokens/Editor). Recibe `{ changes: TokenChange[] }` y reescribe theme.css.
 * No existe en `storybook build`, así que no llega a GitHub Pages.
 *
 * La validación vive en src/tokens/edit-theme.ts: solo reasigna tokens
 * semánticos de color a un tono de la paleta. Además se rechaza cualquier
 * petición que no venga de la misma página (Origin ≠ Host).
 */
export function tokenEditor(): Plugin {
  const themePath = resolve(process.cwd(), "src/styles/theme.css");
  return {
    name: "humanist-token-editor",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(TOKENS_ENDPOINT, (req, res) => {
        const send = (status: number, body: object) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(body));
        };
        if (req.method !== "POST") return send(405, { error: "Método no permitido" });
        const origin = req.headers.origin;
        if (origin && new URL(origin).host !== req.headers.host) return send(403, { error: "Origen no permitido" });

        let raw = "";
        req.on("data", (chunk) => {
          raw += chunk;
          if (raw.length > 100_000) req.destroy();
        });
        req.on("end", async () => {
          try {
            const { changes } = JSON.parse(raw) as { changes: TokenChange[] };
            if (!Array.isArray(changes)) throw new Error("Falta la lista de cambios");
            const next = applyTokenChanges(await readFile(themePath, "utf8"), changes);
            await writeFile(themePath, next);
            send(200, { ok: true, saved: changes.length });
          } catch (e) {
            send(400, { error: e instanceof Error ? e.message : "Error desconocido" });
          }
        });
      });
    },
  };
}
