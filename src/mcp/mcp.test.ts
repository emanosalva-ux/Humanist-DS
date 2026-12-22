import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { model } from "../tokens/load-theme.node";
import { GROUPS, buildCatalog } from "./catalog";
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
    expect(out).toContain("`w-overlay-lg`");
    expect(out).toContain("`bg-raised`");
  });

  it("list_tokens rechaza un grupo que no existe", () => {
    expect(call("list_tokens", { group: "colores" }).isError).toBe(true);
  });

  it("get_doc devuelve la página y avisa si no existe", () => {
    expect(textOf(call("get_doc", { id: "foundations-colors" }))).toMatch(/^# Colors/);
    expect(call("get_doc", { id: "no-existe" }).isError).toBe(true);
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
    expect(TOOLS.length).toBe(3);
  });
});
