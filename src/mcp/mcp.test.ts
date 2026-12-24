import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { model } from "../tokens/load-theme.node";
import { GROUPS, buildCatalog } from "./catalog";
import { storyId } from "../docs/storybook-id";
import { listComponents } from "./components";
import { listDocs, mdxToMarkdown, readDoc } from "./docs";
import { handleLine } from "./protocol";
import { TOOLS, callTool } from "./tools";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const SERVER = fileURLToPath(new URL("../../mcp/server.js", import.meta.url));
const info = { root: ROOT, version: "test" };
const call = (name: string, args: Record<string, unknown> = {}) => callTool(ROOT, name, args);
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
      expect(md).toContain(`import { ${component!.name} } from "humanist-ds/components";`);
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

  it("get_doc devuelve la página y avisa si no existe", () => {
    expect(textOf(call("get_doc", { id: "foundations-colors" }))).toMatch(/^# Colors/);
    expect(call("get_doc", { id: "no-existe" }).isError).toBe(true);
  });
});

describe("skill", () => {
  const skill = readFileSync(join(ROOT, "skills/humanist-ds/SKILL.md"), "utf8");

  it("solo nombra herramientas y páginas que existen", () => {
    const tools = [...skill.matchAll(/`((?:list|get)_\w+)`/g)].map((m) => m[1]);
    expect(new Set(tools)).toEqual(new Set(TOOLS.map((t) => t.name)));
    const ids = new Set(listDocs(ROOT).map((p) => p.id));
    const named = [...skill.matchAll(/`((?:foundations|guides|components|reference)-[a-z-]+)`|id: "([a-z-]+)"/g)].map((m) => m[1] ?? m[2]!);
    expect(named.length).toBeGreaterThan(3);
    for (const id of named) expect(ids.has(id), id).toBe(true);
  });

  it("la sección que manda leer existe", () => {
    expect(readFileSync(join(ROOT, "src/stories/AIAgents.mdx"), "utf8")).toMatch(/^## Instalación$/m);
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
    expect(TOOLS.length).toBe(4);
  });
});
