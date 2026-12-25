/**
 * Comando `humanist-check`: busca en una app las clases que no son de Humanist. Se compila a check/cli.js con
 * `npm run build:mcp`. Sale con 1 si encuentra alguna, para que falle en las comprobaciones de un pull request.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkClasses } from "./check";

const HELP = `Uso: npx humanist-check [carpetas o archivos]

Busca clases que no son de Humanist y dice cuál usar. Sin nada más, revisa src.
Para que no revise una línea, escribe humanist-ignore en un comentario en ella o en la anterior.`;

const FILES = /\.(?:[jt]sx?|mjs|html|vue|svelte|astro|mdx|css|scss)$/;
const SKIP = /^(?:node_modules|dist|build|coverage|\..+)$/;

function filesIn(path: string): string[] {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return SKIP.test(e.name) ? [] : filesIn(join(path, e.name));
    return e.isFile() && FILES.test(e.name) ? [join(path, e.name)] : [];
  });
}

async function main(args: string[]): Promise<number> {
  if (args.includes("--help") || args.includes("-h")) {
    console.log(HELP);
    return 0;
  }
  const paths = args.length ? args : ["src"];
  const missing = paths.filter((p) => !existsSync(p));
  if (missing.length) {
    console.error(`No existe: ${missing.join(", ")}\n\n${HELP}`);
    return 2;
  }
  const files = [...new Set(paths.flatMap((p) => filesIn(resolve(p))))];
  // check/cli.js → raíz del paquete.
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const found = await checkClasses(root, files.map((f) => ({ name: relative(process.cwd(), f).replaceAll("\\", "/"), text: readFileSync(f, "utf8") })));
  if (!found.length) {
    console.log(`Todas las clases son de Humanist (${files.length} archivos).`);
    return 0;
  }
  const place = (f: (typeof found)[number]) => `${f.file}:${f.line}`;
  const width = (values: string[]) => Math.max(...values.map((v) => v.length));
  const [a, b] = [width(found.map(place)), width(found.map((f) => f.className))];
  for (const f of found) console.log(`${place(f).padEnd(a)}  ${f.className.padEnd(b)}  ${f.use}`);
  console.log(`\n${found.length} ${found.length === 1 ? "clase que no es" : "clases que no son"} de Humanist.`);
  return 1;
}

main(process.argv.slice(2)).then(
  (code) => (process.exitCode = code),
  (e: Error) => {
    console.error(/tailwindcss/.test(e.message) ? "Falta tailwindcss en la app: instálalo y vuelve a intentarlo." : e.message);
    process.exitCode = 2;
  },
);
