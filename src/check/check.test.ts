import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { checkClasses } from "./check";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const check = async (text: string, name = "a.tsx") => (await checkClasses(ROOT, [{ name, text }])).map((f) => `${f.line} ${f.className}`);
const use = async (className: string) => (await checkClasses(ROOT, [{ name: "a.tsx", text: `class="${className}"` }]))[0]?.use;

describe("humanist-check", () => {
  it("encuentra lo que es de Tailwind y no de Humanist", async () => {
    expect(await check('<p className="bg-red-500 p-7 text-lg shadow opacity-50 border-3 p-[6px] md:rounded-3xl ring">')).toHaveLength(9);
  });

  it("acepta las clases de Humanist, las de Tailwind sin valor propio y las de la app", async () => {
    const ok = "bg-surface/50 hover:bg-primary-hover p-4 -mt-2 w-1/2 w-full md:p-4 @sm:p-4 dark:p-4 text-h1 font-semibold tracking-wide shadow-md rounded-lg flex items-center grid-cols-3 z-overlay animate-spin data-[state=open]:p-4 mi-clase btn-primary";
    expect(await check(`<p className="${ok}">`)).toEqual([]);
  });

  it("no confunde comentarios, direcciones, propiedades de CSS ni nombres de variables", async () => {
    expect(await check('const shadow = 1; // p-7\n/* bg-red-500\n p-7 */\nconst u = "https://a.com/text-lg/p-7";\nconst f = "drop-shadow(0 0 2px)";')).toEqual([]);
    expect(await check("a { text-shadow: none }\nb { @apply p-7 p-4; }", "a.css")).toEqual(["2 p-7"]);
  });

  it("avisa de una clase inventada con nombre de token, y propone la más parecida", async () => {
    expect(await check('<p className="bg-card text-primary md:hover:bg-surfce rounded-card shadow-card">')).toEqual(["1 bg-card", "1 text-primary", "1 md:hover:bg-surfce", "1 rounded-card", "1 shadow-card"]);
    expect(await check('<p className={clsx("bg-card", active && `text-${tone} rounded-card`, { "shadow-card": on })}>')).toHaveLength(3);
    expect(await check("const row = cn('bg-card');")).toEqual(["1 bg-card"]);
    expect(await use("bg-surfce")).toContain("¿Querías bg-surface?");
    expect(await use("bg-card")).not.toContain("¿Querías");
    expect(await use("bg-card")).toContain("list_tokens");
  });

  it("no toma por inventado lo que no es una clase ni lo que define el CSS de la app", async () => {
    expect(await check('const id = "text-area"; <Field name="bg-card" className={kind === "text-area" ? "p-4" : styles["bg-card"]} />')).toEqual([]);
    const css = { name: "app.css", text: ".bg-pattern { color: red }\n@utility text-shadowed { color: red }" };
    const found = await checkClasses(ROOT, [css, { name: "a.tsx", text: '<p className="hover:bg-pattern text-shadowed bg-card">' }]);
    expect(found.map((f) => f.className)).toEqual(["bg-card"]);
  });

  it("humanist-ignore vale para su línea y la siguiente", async () => {
    expect(await check('{/* humanist-ignore */}\n<i className="p-7" />\n<i className="p-7" />')).toEqual(["3 p-7"]);
    expect(await check('const a = "p-7"; // humanist-ignore')).toEqual([]);
  });

  it("dice qué usar", async () => {
    expect(await use("-mt-7")).toBe("Usa -mt-6 o -mt-8");
    expect(await use("bg-red-500")).toBe("Usa un color de Humanist (bg-*)");
    expect(await use("text-lg")).toContain("text-base");
    expect(await use("@7xl:p-4")).toContain("@lg:");
    expect(await use("leading-tight")).toContain("Quítala");
  });

  // Si falla, check/cli.js no refleja src/check: corre `npm run build:mcp`.
  it("el comando compilado da el mismo resultado y falla si encuentra algo", async () => {
    const file = "src/tokens/tailwind.test.ts";
    const run = (...args: string[]) => spawnSync(process.execPath, ["check/cli.js", ...args], { cwd: ROOT, encoding: "utf8" });
    const bad = run(file);
    expect(bad.status).toBe(1);
    const { readFileSync } = await import("node:fs");
    const expected = await checkClasses(ROOT, [{ name: file, text: readFileSync(`${ROOT}/${file}`, "utf8") }]);
    const lines = bad.stdout.trim().split("\n").slice(0, -2).map((l) => l.replace(/\s+/g, " "));
    expect(lines).toEqual(expected.map((f) => `${f.file}:${f.line} ${f.className} ${f.use}`));
    expect(run("src/components").status).toBe(0);
    expect(run("no-existe").status).toBe(2);
  });
});
