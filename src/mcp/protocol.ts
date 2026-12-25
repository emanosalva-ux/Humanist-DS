/**
 * Lo mínimo del Model Context Protocol para un servidor de herramientas por
 * stdio: JSON-RPC 2.0 con initialize, ping, tools/list y tools/call. Sin
 * dependencias, para que el servidor sea un solo archivo.
 */
import { TOOLS, callTool } from "./tools";

const SUPPORTED = ["2025-06-18", "2025-03-26", "2024-11-05"];

export const INSTRUCTIONS =
  "Humanist es el sistema de diseño de la app: tokens para Tailwind v4 y componentes de React. " +
  "Antes de escribir una pantalla, mira qué componentes hay con list_components y lee la página de cada uno que uses. " +
  "Antes de escribir clases de estilo, busca la clase por su función con list_tokens y lee sus reglas con get_doc. " +
  "Si falta un componente o ningún token sirve, no lo construyas, no inventes clases ni uses valores sueltos: para y pregúntale a la persona (get_doc «contributing»).";

interface Message {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

export interface ServerInfo {
  root: string;
  version: string;
}

/** Responde a un mensaje. Devuelve null para las notificaciones (sin id), y una promesa si la herramienta tarda (check_classes). */
export function handleMessage(info: ServerInfo, msg: Message): object | null {
  const isRequest = msg.id !== undefined && msg.id !== null;
  const ok = (result: object) => ({ jsonrpc: "2.0", id: msg.id, result });
  const fail = (code: number, message: string) => ({ jsonrpc: "2.0", id: msg.id ?? null, error: { code, message } });

  if (typeof msg.method !== "string") return isRequest ? fail(-32600, "Invalid Request") : null;
  if (!isRequest) return null; // notifications/initialized, cancelled…

  switch (msg.method) {
    case "initialize": {
      const asked = msg.params?.protocolVersion;
      return ok({
        protocolVersion: typeof asked === "string" && SUPPORTED.includes(asked) ? asked : SUPPORTED[0],
        capabilities: { tools: {} },
        serverInfo: { name: "humanist", version: info.version },
        instructions: INSTRUCTIONS,
      });
    }
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: TOOLS });
    case "tools/call": {
      const name = msg.params?.name;
      if (typeof name !== "string") return fail(-32602, "Falta el nombre de la herramienta");
      const args = msg.params?.arguments;
      const failed = (e: unknown) => ok({ content: [{ type: "text", text: `Error: ${(e as Error).message}` }], isError: true });
      try {
        const result = callTool(info.root, name, args && typeof args === "object" ? (args as Record<string, unknown>) : {});
        return result instanceof Promise ? result.then(ok, failed) : ok(result);
      } catch (e) {
        return failed(e);
      }
    }
    default:
      return fail(-32601, `Method not found: ${msg.method}`);
  }
}

/** Procesa una línea de stdio (un mensaje JSON). */
export function handleLine(info: ServerInfo, line: string): object | null {
  if (!line.trim()) return null;
  let msg: unknown;
  try {
    msg = JSON.parse(line);
  } catch {
    return { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } };
  }
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) {
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } };
  }
  return handleMessage(info, msg as Message);
}
