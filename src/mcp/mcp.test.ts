import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { model } from "../tokens/load-theme.node";
import { GROUPS, buildCatalog } from "./catalog";
import { storyId } from "../docs/storybook-id";
import { listComponents } from "./components";
import { listDocs, mdxToMarkdown, readDoc } from "./docs";
import { handleLine } from "./protocol";
import { TOOLS, type ToolResult, callTool } from "./tools";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SERVER = fileURLToPath(new URL("../../mcp/server.js", import.meta.url));
const info = { root: ROOT, version: "test" };
const call = (name: string, args: Record<string, unknown> = {}) => callTool(ROOT, name, args) as ToolResult;
/** Las herramientas que responden al momento: todas menos check_classes. */
const textOf = (r: { content: Array<{ text: string }> }) => r.content.map((c) => c.text).join("\n");

describe("catálogo de tokens", () => {
  const catalog = buildCatalog(model);

  it("cada grupo tiene tokens", () => {
    for (const g of GROUPS) expect(catalog.some((e) => e.group === g), g).toBe(true);
  });

  it("cada color con clase tiene su uso", () => {
    const missing = catalog.filter((e) => e.classes.length && ["background", "foreground", "border", "chart", "effect"].includes(e.group) && !e.usage);
    expect(missing.map((e) => e.name)).toEqual([]);
  });

  it("no expone primitivos", () => {
    const all = JSON.stringify(catalog);
    expect(all).not.toMatch(/--(palette|scale|alpha)-/);
  });

  it("las medidas salen en px", () => {
    expect(catalog.find((e) => e.name === "spacing-4")?.value).toBe("16px");
    expect(catalog.find((e) => e.name === "radius-lg")?.value).toBe("16px");
  });
});

describe("páginas de la documentación", () => {
  const pages = listDocs(ROOT);

  it("encuentra todas las páginas, con ids únicos", () => {
    expect(pages.length).toBeGreaterThan(10);
    expect(new Set(pages.map((p) => p.id)).size).toBe(pages.length);
    expect(pages.map((p) => p.id)).toContain("contributing");
  });

  it("las convierte a Markdown sin imports ni JSX fuera de los bloques de código", () => {
    for (const page of pages) {
      const prose = readDoc(ROOT, page).replace(/^```[\s\S]*?^```/gm, "").replace(/`[^`\n]+`/g, "");
      expect(prose, page.id).not.toMatch(/^import /m);
      expect(prose, page.id).not.toMatch(/<\/?[A-Za-z][\w-]*[\s>/]/);
      expect(prose, page.id).not.toContain("?path=/docs/");
    }
  });

  it("todo enlace doc: apunta a una página que existe", () => {
    const ids = new Set(pages.map((p) => p.id));
    for (const page of pages) {
      for (const [, id] of readDoc(ROOT, page).matchAll(/\(doc:([a-z0-9-]+)\)/g)) expect(ids.has(id!), `${page.id} → ${id}`).toBe(true);
    }
  });

  it("la página de un componente trae cómo importarlo, sus props y el código de sus ejemplos", () => {
    for (const { component, ...page } of pages.filter((p) => p.component)) {
      const md = readDoc(ROOT, { ...page, component });
      expect(md).toMatch(new RegExp(`^# ${component!.name}\\n`));
      expect(md).toContain(`import { ${component!.name} } from "humanist/components";`);
      for (const p of component!.props) expect(md, page.id).toContain(`| \`${p.name}\` |`);
      expect(md, page.id).toContain(`\`\`\`tsx\n${component!.examples.Default}\n`);
      // Cada Do/Don't de la página sale entero: su texto y su código.
      const pairs = readFileSync(join(ROOT, page.file), "utf8").match(/<DoDont\b/g)?.length ?? 0;
      expect(md.match(/^\*\*(Do|Don't):\*\* .+\n\n```tsx\n/gm)?.length ?? 0, page.id).toBe(pairs * 2);
    }
  });

  it("deja intactos los bloques de código y cambia las tablas generadas por una nota", () => {
    const md = mdxToMarkdown(
      [
        'import { X } from "y";',
        '<Meta title="A/B" />',
        "# B",
        '<ChartSeries />',
        '<ColorList use="surface" />',
        "```html",
        '<html data-theme="dark">',
        "```",
        "Ver <code>bg-surface</code> en [Colors](?path=/docs/foundations-colors--docs).",
      ].join("\n"),
    );
    expect(md).toContain('`group: "chart"`');
    expect(md).toContain("los grupos `background`, `foreground` y `border`");
    expect(md).toContain('<html data-theme="dark">');
    expect(md).toContain("Ver `bg-surface` en [Colors](doc:foundations-colors).");
    expect(md).not.toContain("import");
  });
});

describe("herramientas", () => {
  it("list_tokens busca por función", () => {
    const out = textOf(call("list_tokens", { query: "modal" }));
    expect(out).toContain("`bg-raised`");
  });

  it.each([
    ["fondo de una card", "`bg-surface`"],
    ["padding de 16 px", "`p-4`"],
    ["capa de un menú", "`z-popover`"],
    ["var(--background-surface)", "`bg-surface`"],
    ["--spacing-4", "`p-4`"],
    ["fondo de página", "`bg-primary`"],
    ["texto secundario", "`text-secondary`"],
    ["fila seleccionada", "`bg-primary-selected`"],
    ["fondo de una tarjeta", "`bg-surface`"],
    ["enlace", "`text-link`"],
    ["botón eliminar", "`bg-destructive`"],
    ["peligro", "`text-error`"],
    ["muted text", "`text-caption`"],
    ["botón primario", "`bg-brand`"],
    ["texto pequeño", "`text-xs`"],
    // Ningún token lo nombra: dice en qué grupos mirar.
    ["ancho de un modal", "`sizing`"],
    ["borde de una tabla", "`border`"],
  ])("list_tokens entiende varias palabras: %s", (query, expected) => {
    expect(textOf(call("list_tokens", { query }))).toContain(expected);
  });

  it("list_tokens pone primero el grupo que se nombra", () => {
    expect(textOf(call("list_tokens", { query: "texto de error" }))).toMatch(/^## foreground/);
  });

  it("list_tokens avisa si solo coincide una parte de la búsqueda, y si no hay nada, lo dice", () => {
    const near = textOf(call("list_tokens", { query: "fondo de una fila con zigzag" }));
    expect(near).toMatch(/^Ningún token coincide con todo/);
    expect(near).toContain("`bg-primary-hover`");
    expect(textOf(call("list_tokens", { query: "zigzag" }))).toMatch(/^Ningún token coincide con «zigzag»/);
  });

  it("list_tokens no confunde 16px con 160px, y con values nombra tokens que existen", () => {
    expect(textOf(call("list_tokens", { query: "16 px" }))).not.toMatch(/ 160px/);
    const css = readFileSync(join(ROOT, "src/styles/theme.css"), "utf8");
    const names = GROUPS.flatMap((group) => [...textOf(call("list_tokens", { group, values: true })).matchAll(/token `(--[^`]+)`/g)].map((m) => m[1]!));
    expect(names.length).toBeGreaterThan(100);
    expect(names.filter((n) => !css.includes(`${n}:`))).toEqual([]);
  });

  it("las cabeceras de los agentes y las skills se pueden leer: con «: » dentro, el texto va entre comillas", () => {
    const files = [".claude/agents", ".claude/skills", "skills"].flatMap((dir) =>
      readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" }).filter((p) => p.endsWith(".md")).map((p) => join(ROOT, dir, p)),
    );
    expect(files.length).toBeGreaterThan(2);
    for (const file of files) {
      const header = readFileSync(file, "utf8").split(/^---\r?$/m)[1] ?? "";
      expect(header.split(/\r?\n/).filter((l) => /^\w[\w-]*: [^"'].*: /.test(l)), file).toEqual([]);
    }
  });

  it("list_tokens rechaza un grupo que no existe", () => {
    expect(call("list_tokens", { group: "colores" }).isError).toBe(true);
  });

  it("list_components da todos los componentes con su descripción y una página que existe", () => {
    const out = textOf(call("list_components"));
    const ids = [...out.matchAll(/página: `([^`]+)`/g)].map((m) => m[1]!);
    expect(ids).toEqual(listComponents(ROOT).map((c) => storyId(c.title)));
    for (const id of ids) expect(call("get_doc", { id }).isError, id).toBeUndefined();
    for (const c of listComponents(ROOT)) expect(c.description, c.name).not.toBe("");
  });

  it("list_tokens da los valores solo si se piden", () => {
    expect(textOf(call("list_tokens", { query: "surface" }))).not.toMatch(/light: #/);
    const colors = textOf(call("list_tokens", { group: "background", values: true }));
    expect(colors).toMatch(/`bg-surface` · token `--background-surface` · light: #[\da-f]{6} · dark: #[\da-f]{6}/);
    const all = GROUPS.map((group) => textOf(call("list_tokens", { group, values: true }))).join("\n");
    expect(all).not.toMatch(/var\(|color-mix/);
    expect(textOf(call("list_tokens", { group: "shadow", values: true }))).toMatch(/`shadow-md` · light: 0 4px 8px -2px rgb\(/);
  });

  it("get_doc devuelve la página y avisa si no existe", () => {
    expect(textOf(call("get_doc", { id: "foundations-colors" }))).toMatch(/^# Colors/);
    expect(call("get_doc", { id: "no-existe" }).isError).toBe(true);
  });
});

describe("skills", () => {
  const names = readdirSync(join(ROOT, "skills"));
  const read = (name: string) => readFileSync(join(ROOT, "skills", name, "SKILL.md"), "utf8");
  const skill = read("humanist");
  const paper = readFileSync(join(ROOT, "skills/humanist/paper.md"), "utf8");
  const files = readdirSync(join(ROOT, "skills"), { recursive: true, encoding: "utf8" }).filter((p) => p.endsWith(".md"));
  const all = files.map((p) => readFileSync(join(ROOT, "skills", p), "utf8")).join("\n");

  it("cada una se llama como su carpeta y dice cuándo se usa y cuándo no", () => {
    for (const name of names) {
      const header = read(name).split(/^---\r?$/m)[1]!;
      expect(header.match(/^name: (.+?)\r?$/m)?.[1]).toBe(name);
      const description = header.match(/^description: (.+?)\r?$/m)![1]!;
      expect(description, name).toMatch(/Úsala .*No la uses /);
      expect(description.length, name).toBeLessThanOrEqual(1024);
    }
  });

  it("los archivos de apoyo que nombran existen", () => {
    for (const name of names)
      for (const [, path] of read(name).matchAll(/`(references\/[\w-]+\.md)`/g)) expect(readdirSync(join(ROOT, "skills", name, "references")), name).toContain(path!.split("/")[1]);
    expect(read("humanist-ux-flow")).toContain("`references/");
  });

  it("la base y AI agents las nombran todas, y ninguna nombra una que no existe", () => {
    const page = readFileSync(join(ROOT, "src/stories/AIAgents.mdx"), "utf8");
    for (const name of names) {
      expect(page, name).toContain(`| \`${name}\` |`);
      if (name !== "humanist") expect(skill, name).toContain(`| \`${name}\` |`);
      if (name !== "humanist") expect(read(name), name).toContain("`humanist`");
    }
    const named = [...(all + page).matchAll(/`\/?(humanist-[a-z-]+)`/g)].map((m) => m[1]!).filter((n) => n !== "humanist-check");
    for (const name of named) expect(names, name).toContain(name);
  });

  it("solo nombra herramientas y páginas que existen", () => {
    const tools = [...skill.matchAll(/`((?:list|get|check)_\w+)`/g)].map((m) => m[1]);
    expect(new Set(tools)).toEqual(new Set(TOOLS.map((t) => t.name)));
    const ids = new Set(listDocs(ROOT).map((p) => p.id));
    const named = [...all.matchAll(/`((?:foundations|guides|components|patterns|reference)-[a-z-]+)`|id: "([a-z-]+)"/g)].map((m) => m[1] ?? m[2]!);
    expect(named.length).toBeGreaterThan(3);
    for (const id of named) expect(ids.has(id), id).toBe(true);
  });

  it("en Paper, el código de los componentes está donde dice", () => {
    for (const name of names.filter((n) => n.includes("-paper-"))) expect(read(name), name).toContain("`paper.md`");
    const lib = read("humanist-paper-component").match(/node_modules\/humanist\/(lib\/[\w.]+)/)![1]!;
    expect(readFileSync(join(ROOT, lib), "utf8")).toContain("function Button(");
  });

  it("la sección que manda leer existe", () => {
    const page = readFileSync(join(ROOT, "src/stories/AIAgents.mdx"), "utf8");
    // También las nombra el mensaje de «Instalación desde el chat».
    for (const title of ["## Instalación desde el chat", "## Instalación manual", "### 2. Conectar el servidor", "### 3. Copiar las skills"]) expect(page.split(/\r?\n/), title).toContain(title);
    const start = readFileSync(join(ROOT, "src/stories/GettingStarted.mdx"), "utf8").split(/\r?\n/);
    for (const title of ["### 1. Instalar", "### 2. Importar"]) expect(start, title).toContain(title);
  });
});

describe("protocolo", () => {
  it("responde a initialize con la versión pedida si la soporta", () => {
    const r = handleLine(info, JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } })) as {
      result: { protocolVersion: string; capabilities: object };
    };
    expect(r.result.protocolVersion).toBe("2025-03-26");
    expect(r.result.capabilities).toEqual({ tools: {} });
  });

  it("ignora las notificaciones y rechaza métodos desconocidos", () => {
    expect(handleLine(info, JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }))).toBeNull();
    expect(handleLine(info, JSON.stringify({ jsonrpc: "2.0", id: 2, method: "nada" }))).toMatchObject({ error: { code: -32601 } });
    expect(handleLine(info, "{roto")).toMatchObject({ error: { code: -32700 } });
  });
});

describe("mcp/server.js (lo que se instala)", () => {
  // Si falla, mcp/server.js no refleja src/mcp o los mapas de uso: corre `npm run build:mcp`.
  it("está al día con el código fuente", () => {
    const requests = [
      { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } },
      { jsonrpc: "2.0", method: "notifications/initialized" },
      { jsonrpc: "2.0", id: 2, method: "tools/list" },
      ...GROUPS.map((group, i) => ({ jsonrpc: "2.0", id: 10 + i, method: "tools/call", params: { name: "list_tokens", arguments: { group } } })),
      { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "list_components", arguments: {} } },
      { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "get_doc", arguments: { id: "components-button" } } },
      { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "get_doc", arguments: { id: "foundations-typography" } } },
    ];
    const run = spawnSync(process.execPath, [SERVER], { input: requests.map((r) => JSON.stringify(r)).join("\n") + "\n", encoding: "utf8" });
    expect(run.status).toBe(0);
    const responses = run.stdout.trim().split("\n").map((l) => JSON.parse(l) as { id: number; result: unknown });
    const expected = requests.flatMap((r) => {
      const res = handleLine({ root: ROOT, version: info.version }, JSON.stringify(r));
      return res ? [res] : [];
    });
    // La versión la lee de package.json; lo demás debe coincidir.
    const strip = (r: object) => JSON.parse(JSON.stringify(r).replace(/"version":"[^"]*"/, '"version":"x"'));
    expect(responses.map(strip)).toEqual(expected.map(strip));
    expect(TOOLS.length).toBe(5);
  });

  it("check_classes responde aunque se cierre la entrada", () => {
    const ask = (id: number, code: string) => JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call", params: { name: "check_classes", arguments: { code } } });
    const run = spawnSync(process.execPath, [SERVER], { input: `${ask(1, "p-7 p-4 opacity-50")}\n${ask(2, '<div className="bg-surface p-4">')}\n`, encoding: "utf8" });
    const [bad, good] = run.stdout.trim().split("\n").map((l) => textOf((JSON.parse(l) as { result: ToolResult }).result));
    expect(bad).toContain("`p-7` · Usa p-6 o p-8");
    expect(bad).toContain("`opacity-50`");
    expect(bad).not.toContain("`p-4`");
    expect(good).toContain("Todas las clases son de Humanist");
  });
});
