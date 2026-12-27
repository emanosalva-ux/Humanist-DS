/**
 * Componentes para el servidor MCP. Los datos están en `lib/components.json`, que
 * `npm run build:components` genera desde las stories: un componente nuevo sale solo.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { storyId } from "../docs/storybook-id";

export interface ComponentInfo {
  name: string;
  /** Título de Storybook: `Components/Text and icons/Heading`. */
  title: string;
  description: string;
  props: { name: string; type: string; default: string; description: string }[];
  /** JSX de cada story, por su nombre. */
  examples: Record<string, string>;
}

export const componentFile = (name: string) => `src/components/${name}/${name}.mdx`;

export function listComponents(root: string): ComponentInfo[] {
  const file = join(root, "lib", "components.json");
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as ComponentInfo[]) : [];
}

/** Una línea por componente, con el id de su página. */
export const formatComponent = (c: ComponentInfo) => `- \`${c.name}\` · ${c.description} · página: \`${storyId(c.title)}\``;

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ");
const codeCell = (s: string) => (s ? `\`${cell(s)}\`` : "");

/** La tabla de props, la misma que muestra Storybook. */
export function propsTable(c: ComponentInfo): string {
  const rows = c.props.map((p) => `| \`${p.name}\` | ${codeCell(p.type)} | ${cell(p.default)} | ${cell(p.description)} |`);
  return ["| Prop | Valores | Por defecto | Qué hace |", "|---|---|---|---|", ...rows].join("\n");
}

const fence = (code: string) => `\`\`\`tsx\n${code}\n\`\`\``;

const dedent = (code: string) => {
  const lines = code.replace(/^\n+|\s+$/g, "").split("\n");
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length));
  return lines.map((l) => l.slice(indent)).join("\n");
};

/** El JSX de un ejemplo, sin los paréntesis ni el fragmento que lo envuelven. */
const exampleCode = (raw: string) => {
  const inner = raw.trim().replace(/^\(([\s\S]*)\)$/, "$1");
  return dedent(inner.replace(/^\s*<>([\s\S]*)<\/>\s*$/, "$1"));
};

/**
 * Cambia los bloques de Storybook de la página de un componente por texto: los ejemplos, por su
 * código; los controles, por la tabla de props, y los Do/Don't, por su texto y su código.
 */
export function componentBlocks(source: string, component: ComponentInfo, all: ComponentInfo[]): string {
  return source
    .replace(/<Meta\s+of=\{\w+\}\s*\/>/, "")
    .replace(/<\/PageHeader>/, `</PageHeader>\n\nSe importa así:\n\n${fence(`import { ${component.name} } from "humanist/components";`)}`)
    .replace(/<Canvas\s+of=\{\w+\.(\w+)\}\s*\/>/g, (_, story: string) =>
      component.examples[story] ? fence(component.examples[story]) : "_[Ejemplo interactivo: solo se ve en Storybook.]_",
    )
    .replace(/<Controls\s+of=\{[\w.]+\}\s*\/>/g, () => propsTable(component))
    .replace(/<DoDont\b([\s\S]*?)\n\/>/g, (_, raw: string) =>
      (["good", "bad"] as const)
        .flatMap((kind) => {
          const m = raw.match(new RegExp(`${kind}=\\{\\{\\s*example:\\s*([\\s\\S]*?),\\s*text:\\s*"([^"]*)",?\\s*\\}\\}`));
          return m ? [`**${kind === "good" ? "Do" : "Don't"}:** ${m[2]}\n\n${fence(exampleCode(m[1]!))}`] : [];
        })
        .join("\n\n"),
    )
    .replace(/<RelatedComponents\s+names="([^"]*)"\s*\/>/g, (_, names: string) =>
      names
        .split(",")
        .flatMap((n) => all.find((c) => c.name === n.trim()) ?? [])
        .map((c) => `- [${c.name}](doc:${storyId(c.title)}): ${c.description}`)
        .join("\n"),
    );
}
