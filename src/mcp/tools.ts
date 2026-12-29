/**
 * Herramientas del servidor MCP. Solo leen: tokens de theme.css, componentes y
 * páginas de la documentación, tal como están en la versión instalada del paquete.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseTheme } from "../tokens/parse-theme";
import { checkClasses } from "../check/check";
import { GROUPS, GROUP_DOC, buildCatalog, filterCatalog, formatEntry, groupsFor, nearestTokens, withValues } from "./catalog";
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
      "Busca tokens de Humanist y devuelve su clase de Tailwind, su uso y, si es una medida, su valor en px. " +
      "Úsala para elegir la clase de un estilo por su función (fondo de una card, padding de 16 px, capa de un menú). " +
      "Sin argumentos, lista los grupos.",
    inputSchema: {
      type: "object",
      properties: {
        group: { type: "string", enum: [...GROUPS], description: "Grupo de tokens." },
        query: { type: "string", description: "Qué buscas, en una o varias palabras. Ej.: «card», «fondo de una card», «padding de 16 px»." },
        values: {
          type: "boolean",
          description: "Añade el nombre de cada token y el valor de los colores y las sombras en light y dark. Solo para herramientas de diseño que no admiten clases, como Paper; en código usa la clase.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "list_components",
    description:
      "Lista los componentes de Humanist con su descripción y el id de su página. Úsala antes de escribir una pantalla, " +
      "para saber qué existe y qué falta. Las props y los ejemplos de cada uno están en su página: léela con get_doc.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "list_docs",
    description: "Lista las páginas de la documentación de Humanist con el id que se pasa a get_doc.",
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
  {
    name: "check_classes",
    description:
      "Revisa un fragmento de código y dice qué clases no son de Humanist y cuál usar en su lugar. Úsala con todo el código de interfaz que escribas, antes de entregarlo.",
    inputSchema: {
      type: "object",
      properties: { code: { type: "string", description: "El código, completo o por partes. Sirve JSX, HTML o una lista de clases." } },
      required: ["code"],
      additionalProperties: false,
    },
  },
];

const text = (t: string, isError = false): ToolResult => ({ content: [{ type: "text", text: t }], ...(isError ? { isError } : {}) });

export function callTool(root: string, name: string, args: Record<string, unknown> = {}): ToolResult | Promise<ToolResult> {
  switch (name) {
    case "list_tokens":
      return listTokens(root, str(args.group), str(args.query), args.values === true);
    case "list_components":
      return text(
        `${listComponents(root).map(formatComponent).join("\n")}\n\nSe importan de \`humanist/components\`. Si falta el que necesitas, ` +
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
    case "check_classes": {
      const code = str(args.code);
      if (!code) return text("Falta `code`: pasa el código que quieres revisar.", true);
      // Sin atributos ni comillas, es una lista de clases.
      const source = /[<"'`]/.test(code) ? code : `class="${code}"`;
      return checkClasses(root, [{ name: "code", text: source }]).then((found) =>
        text(
          found.length
            ? `${found.map((f) => `- Línea ${f.line} · \`${f.className}\` · ${f.use}`).join("\n")}\n\nCorrígelas y vuelve a comprobar.`
            : "Todas las clases son de Humanist. Comprueba tú que cada una es la adecuada para su función (list_tokens).",
        ),
      );
    }
    default:
      return text(`Herramienta desconocida: ${name}.`, true);
  }
}

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);

function listTokens(root: string, group?: string, query?: string, values = false): ToolResult {
  if (group && !(GROUPS as readonly string[]).includes(group)) {
    return text(`Grupo desconocido: «${group}». Grupos: ${GROUPS.join(", ")}.`, true);
  }
  const model = parseTheme(readFileSync(join(root, "src", "styles", "theme.css"), "utf8"));
  const catalog = values ? withValues(buildCatalog(model), model) : buildCatalog(model);

  if (!group && !query) {
    const lines = GROUPS.map((g) => `- \`${g}\` · ${catalog.filter((e) => e.group === g).length} tokens · reglas: \`${GROUP_DOC[g]}\``);
    return text(`Grupos de tokens (pasa uno en \`group\`):\n\n${lines.join("\n")}`);
  }

  const found = filterCatalog(catalog, group, query);
  // Primero los grupos que nombra la búsqueda: en «texto de error», los de texto antes que los de fondo.
  const named = groupsFor(query);
  const order = [...named, ...GROUPS.filter((g) => !named.includes(g))];
  const sections = (entries: typeof catalog) =>
    order
      .filter((g) => entries.some((e) => e.group === g))
      .map((g) => `## ${g}\n\nReglas: get_doc \`${GROUP_DOC[g]}\`\n\n${entries.filter((e) => e.group === g).map((e) => formatEntry(e, values)).join("\n")}`)
      .join("\n\n");
  if (!found.length) {
    const near = nearestTokens(catalog, group, query);
    if (near.length) {
      return text(`Ningún token coincide con todo «${query}». Estos coinciden en parte: comprueba en su uso si alguno sirve.\n\n${sections(near)}`);
    }
    const groups = group ? [] : named;
    if (groups.length) {
      return text(
        `Ningún token nombra «${query}», pero puede haber uno que sirva. Mira estos grupos y sus reglas antes de decir que falta:\n\n` +
          groups.map((g) => `- \`${g}\` · reglas: \`${GROUP_DOC[g]}\``).join("\n"),
      );
    }
    return text(
      `Ningún token coincide${group ? ` en \`${group}\`` : ""}${query ? ` con «${query}»` : ""}. ` +
        "Si ninguno sirve, no inventes una clase ni uses un valor suelto: para y pregúntale a la persona (ver get_doc «contributing»).",
    );
  }
  return text(sections(found));
}
