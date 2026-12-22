import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { createServer, request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import { toJson } from "../core/json";
import { fixture } from "../core/fixture";
import { createProject } from "../core/model";
import { createHandler } from "./plugin";

let dir: string;
let out: string;
let server: Server;
let port: number;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "tokens-"));
  out = join(dir, "salida");
  const handler = createHandler(dir, out, process.cwd());
  server = createServer((req, res) => {
    req.url = req.url!.replace("/api", "") || "/"; // lo que hace el middleware de Vite
    void handler(req, res);
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  port = (server.address() as AddressInfo).port;
});
afterEach(async () => {
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
  await rm(dir, { recursive: true, force: true });
});

const good = { "X-Tokens": "1", "Content-Type": "application/json" };
const body = (revision: string | null = null, json = toJson(createProject("A"))) => JSON.stringify({ json, revision });

function call(method: string, path: string, headers: Record<string, string> = {}, data?: string) {
  return new Promise<{ status: number; body: string }>((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, method, path: `/api${/^\/(exports|humanist)/.test(path) ? "" : "/projects"}${path}`, headers }, (res) => {
      let text = "";
      res.on("data", (c) => (text += c));
      res.on("end", () => resolve({ status: res.statusCode!, body: text }));
    });
    req.on("error", reject);
    req.end(data);
  });
}

it("guarda, lista y abre", async () => {
  expect((await call("PUT", "/a", good, body())).status).toBe(200);
  expect(JSON.parse((await call("GET", "")).body)).toEqual([{ file: "a", name: "A" }]);
  expect(JSON.parse((await call("GET", "/a")).body).revision).toBeTruthy();
  expect((await call("GET", "/b")).status).toBe(404);
});

it("rechaza guardar sin la cabecera propia", async () => {
  expect((await call("PUT", "/a", {}, body())).status).toBe(403);
  expect(await readdir(dir)).toEqual([]);
});

it("rechaza otros orígenes y otros hosts", async () => {
  expect((await call("PUT", "/a", { ...good, Origin: "https://ejemplo.com" }, body())).status).toBe(403);
  expect((await call("GET", "", { Origin: "http://localhost:9999" })).status).toBe(403);
  expect((await call("GET", "", { Host: "ejemplo.com" })).status).toBe(403);
  expect((await call("GET", "", { Origin: `http://127.0.0.1:${port}` })).status).toBe(200);
});

it("rechaza lo que no se podría volver a abrir", async () => {
  expect((await call("PUT", "/a", good, body(null, "{"))).status).toBe(400);
  expect((await call("PUT", "/a", good, "no es json")).status).toBe(400);
  expect((await call("PUT", "/a", good, JSON.stringify({ json: 3 }))).status).toBe(400);
  expect((await call("PUT", "/..%2Fx", good, body())).status).toBe(400);
  expect((await call("GET", "/%E0%A4%A")).status).toBe(400);
  expect((await call("DELETE", "/a", good)).status).toBe(405);
  expect(await readdir(dir)).toEqual([]);
});

it("avisa de un conflicto", async () => {
  await call("PUT", "/a", good, body());
  expect((await call("PUT", "/a", good, body("antigua"))).status).toBe(409);
});

it("limita el tamaño", async () => {
  const status = await call("PUT", "/a", good, "x".repeat(5 * 1024 * 1024 + 1)).then((r) => r.status, () => 413);
  expect(status).toBe(413);
  expect((await call("GET", "")).body).toBe("[]");
});

it("exporta el CSS a su carpeta, y lo sustituye al repetir", async () => {
  const send = (json: string) => call("PUT", "/exports/a", good, JSON.stringify({ json }));
  const res = await send(toJson(fixture()));
  expect(res.status).toBe(200);
  expect(JSON.parse(res.body)).toEqual({ path: "tools/tokens/salida/a.css" });
  expect(await readFile(join(out, "a.css"), "utf8")).toContain("--paleta-gris-50: #fafafa;");
  const otro = fixture();
  otro.collections[0]!.name = "Base";
  await send(toJson(otro));
  expect(await readFile(join(out, "a.css"), "utf8")).toContain("--base-gris-50");
  expect(await readdir(out)).toEqual(["a.css"]);
});

it("exportar tiene las mismas protecciones que guardar", async () => {
  const data = JSON.stringify({ json: toJson(fixture()) });
  expect((await call("PUT", "/exports/a", {}, data)).status).toBe(403);
  expect((await call("PUT", "/exports/..%2Fa", good, data)).status).toBe(400);
  expect((await call("PUT", "/exports/a", good, JSON.stringify({ json: toJson(createProject("x")) }))).status).toBe(400);
  expect((await call("GET", "/exports/a")).status).toBe(405);
  expect((await call("GET", "/exports")).status).toBe(400);
  expect(await readdir(dir)).toEqual([]);
});

it("Humanist tiene las mismas protecciones", async () => {
  const data = JSON.stringify({ json: toJson(fixture()), revision: "x" });
  expect((await call("GET", "/humanist")).status).toBe(200);
  expect((await call("GET", "/humanist", { Origin: "https://ejemplo.com" })).status).toBe(403);
  expect((await call("PUT", "/humanist", {}, data)).status).toBe(403);
  expect((await call("POST", "/humanist")).status).toBe(403);
  expect((await call("PUT", "/humanist", good, data)).status).toBe(409);
  expect((await call("GET", "/humanist/a")).status).toBe(400);
});
