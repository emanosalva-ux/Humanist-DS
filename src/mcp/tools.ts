/**
 * Herramientas del servidor MCP. Solo leen: tokens de theme.css, componentes y
 * páginas de la documentación, tal como están en la versión instalada del paquete.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseTheme } from "../tokens/parse-theme";
import { GROUPS, GROUP_DOC, buildCatalog, filterCatalog, formatEntry } from "./catalog";
import { formatComponent, listComponents } from "./components";
import { listDocs, readDoc } from "./docs";

export interface ToolDef {
  name: string;
  description: string;
  inputSchema: { type: "object"; properties: Record<string, unknown>; required?: string[]; additionalProperties: false };
}

export interface ToolResult {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

export const TOOLS: ToolDef[] = [
  {
    name: "list_tokens",
    description:
      "Busca tokens de Humanist DS y devuelve su clase de Tailwind, su uso y, si es una medida, su valor en px. " +
      "Úsala para elegir la clase de un estilo por su función (fondo de una card, padding de 16 px, ancho de un modal). " +
      "Sin argumentos, lista los grupos.",
    inputSchema: {
      type: "object",
      properties: {
        group: { type: "string", enum: [...GROUPS], description: "Grupo de tokens." },
        query: { type: "string", description: "Texto a buscar en el nombre, la clase o el uso. Ej.: «card», «modal», «error»." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "list_components",
    description:
      "Lista los componentes de Humanist DS con su descripción y el id de su página. Úsala antes de escribir una pantalla, " +
      "para saber qué existe y qué falta. Las props y los ejemplos de cada uno están en su página: léela con get_doc.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "list_docs",
    description: "Lista las páginas de la documentación de Humanist DS con el id que se pasa a get_doc.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_doc",
    description:
      "Devuelve una página de la documentación en Markdown: reglas de uso, accesibilidad, guías de textos, y las props y ejemplos de cada componente. " +
      "Los enlaces `doc:<id>` apuntan a otras páginas que también se leen con get_doc.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Id de la página, de list_docs. Ej.: «foundations-colors»." } },
      required: ["id"],
      additionalProperties: false,
    },
  },
];

const text = (t: string, isError = false): ToolResult => ({ content: [{ type: "text", text: t }], ...(isError ? { isError } : {}) });

export function callTool(root: string, name: string, args: Record<string, unknown> = {}): ToolResult {
  switch (name) {
    case "list_tokens":
      return listTokens(root, str(args.group), str(args.query));
    case "list_components":
      return text(
        `${listComponents(root).map(formatComponent).join("\n")}\n\nSe importan de \`humanist-ds/components\`. Si falta el que necesitas, ` +
          "no lo construyas: para y pregúntale a la persona (ver get_doc «contributing»).",
      );
    case "list_docs":
      return text(listDocs(root).map((p) => `- \`${p.id}\` · ${p.title}`).join("\n"));
    case "get_doc": {
      const id = str(args.id);
      const page = listDocs(root).find((p) => p.id === id);
      if (!page) return text(`No existe la página «${id ?? ""}». Usa list_docs para ver los ids.`, true);
      return text(readDoc(root, page));
    }
    default:
      return text(`Herramienta desconocida: ${name}.`, true);
  }
}

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);

function listTokens(root: string, group?: string, query?: string): ToolResult {
  if (group && !(GROUPS as readonly string[]).includes(group)) {
    return text(`Grupo desconocido: «${group}». Grupos: ${GROUPS.join(", ")}.`, true);
  }
  const catalog = buildCatalog(parseTheme(readFileSync(join(root, "src", "styles", "theme.css"), "utf8")));

  if (!group && !query) {
    const lines = GROUPS.map((g) => `- \`${g}\` · ${catalog.filter((e) => e.group === g).length} tokens · reglas: \`${GROUP_DOC[g]}\``);
    return text(`Grupos de tokens (pasa uno en \`group\`):\n\n${lines.join("\n")}`);
  }

  const found = filterCatalog(catalog, group, query);
  if (!found.length) {
    return text(
      `Ningún token coincide${group ? ` en \`${group}\`` : ""}${query ? ` con «${query}»` : ""}. ` +
        "Si ninguno sirve, no inventes una clase ni uses un valor suelto: para y pregúntale a la persona (ver get_doc «contributing»).",
    );
  }
  const sections = GROUPS.filter((g) => found.some((e) => e.group === g)).map((g) => {
    const lines = found.filter((e) => e.group === g).map(formatEntry);
    return `## ${g}\n\nReglas: get_doc \`${GROUP_DOC[g]}\`\n\n${lines.join("\n")}`;
  });
  return text(sections.join("\n\n"));
}
