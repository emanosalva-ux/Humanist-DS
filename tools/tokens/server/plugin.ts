import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin } from "vite";
import { toCss } from "../core/css";
import { isValidFile } from "../core/files";
import { fromJson, toJson } from "../core/json";
import { createHumanist } from "./humanist";
import { createStore, replaceFile } from "./store";

const MAX_BODY = 5 * 1024 * 1024;
const AREAS = new Set(["projects", "exports", "humanist"]);
const LOCAL = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Solo la propia página: ni otras webs abiertas en el navegador ni otros equipos. */
function isLocal(req: IncomingMessage): boolean {
  const host = req.headers.host ?? "";
  if (!URL.canParse(`http://${host}`) || !LOCAL.has(new URL(`http://${host}`).hostname)) return false;
  const origin = req.headers.origin;
  return origin === undefined || origin === `http://${host}`;
}

async function readBody(req: IncomingMessage): Promise<string | undefined> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size <= MAX_BODY) chunks.push(chunk); // lo que sobra se descarta, para poder responder
  }
  return size > MAX_BODY ? undefined : Buffer.concat(chunks).toString("utf8");
}

/** Sin `revision` cuenta como undefined: solo hace falta para guardar un proyecto. */
function parseBody(text: string): { json: string; revision?: string | null } | undefined {
  try {
    const data = JSON.parse(text) as { json?: unknown; revision?: unknown } | null;
    if (typeof data?.json !== "string") return undefined;
    const { revision } = data;
    if (revision !== undefined && revision !== null && typeof revision !== "string") return undefined;
    return { json: data.json, revision };
  } catch {
    return undefined;
  }
}

/**
 * GET /projects · GET y PUT /projects/:file · PUT /exports/:file · GET, PUT y POST /humanist, con la URL ya
 * sin /api. `dir` guarda los proyectos; `out`, el CSS exportado, y `root` es el repositorio de Humanist.
 */
export function createHandler(dir: string, out: string, root: string) {
  const store = createStore(dir);
  const humanist = createHumanist(root, out);

  return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    const send = (status: number, data: unknown) => {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      res.end(JSON.stringify(data));
    };
    try {
      if (!isLocal(req)) return send(403, { error: "Petición no permitida" });

      const [, area, file = "", ...rest] = (req.url ?? "/").split("?")[0]!.split("/");
      if (rest.length || !AREAS.has(area!) || (area === "humanist" && file)) return send(400, { error: "Petición no válida" });
      if (area === "projects" && req.method === "GET" && !file) return send(200, await store.list());
      if (area === "humanist" && req.method === "GET") return send(200, await humanist.read());
      if (area !== "humanist" && !isValidFile(file)) return send(400, { error: "Nombre de archivo no válido" });

      if (area === "projects" && req.method === "GET") {
        const stored = await store.read(file);
        return stored ? send(200, stored) : send(404, { error: "El proyecto ya no existe" });
      }
      if (area === "humanist" && req.method === "POST") {
        if (req.headers["x-tokens"] !== "1") return send(403, { error: "Petición no permitida" });
        return send(200, await humanist.test());
      }
      if (req.method === "PUT") {
        // Otra web no puede añadir esta cabecera sin permiso del servidor (CORS).
        if (req.headers["x-tokens"] !== "1") return send(403, { error: "Petición no permitida" });
        const text = await readBody(req);
        if (text === undefined) return send(413, { error: "El proyecto es demasiado grande" });
        const save = parseBody(text);
        if (!save) return send(400, { error: "Petición no válida" });
        const parsed = fromJson(save.json);
        if (!parsed.ok) return send(400, { error: parsed.error });
        if (area === "exports") {
          const css = toCss(parsed.project);
          if (!css.ok) return send(400, { error: css.error });
          await replaceFile(out, `${file}.css`, css.css);
          return send(200, { path: `tools/tokens/salida/${file}.css` });
        }
        if (area === "humanist") {
          if (typeof save.revision !== "string") return send(400, { error: "Petición no válida" });
          const applied = await humanist.apply(parsed.project, save.revision);
          if (!applied.ok) return send(applied.status, { error: applied.error });
          return send(200, { json: toJson(applied.project), usages: applied.usages });
        }
        if (save.revision === undefined) return send(400, { error: "Petición no válida" });
        const result = await store.write(file, save.json, save.revision);
        return result === "conflict"
          ? send(409, { error: "El proyecto cambió después de abrirlo" })
          : send(200, { revision: result.revision });
      }
      return send(405, { error: "Petición no permitida" });
    } catch (e) {
      console.error(e);
      if (!res.headersSent) send(500, { error: "No se pudo leer o guardar en el disco" });
    }
  };
}

export function tokensApi(dir: string, out: string, root: string): Plugin {
  return {
    name: "tokens-api",
    configureServer(server) {
      const handler = createHandler(dir, out, root);
      server.middlewares.use("/api", (req, res) => void handler(req, res));
    },
  };
}
