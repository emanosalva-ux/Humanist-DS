/**
 * Compila los componentes para las apps: `npm run build:components` escribe `lib/`.
 *
 * - `lib/index.js`: los componentes que exporta `src/components/index.ts`.
 * - `lib/copy.js`: los textos que se repiten, de `src/copy/index.ts`.
 * - `lib/types/`: los tipos de los dos.
 * - `lib/components.json`: lo que el servidor MCP cuenta de cada uno (descripción, props y
 *   ejemplos). Sale de sus stories, igual que en Storybook: no hay otra lista que mantener.
 *
 * `lib/` se sube al repositorio porque el paquete se instala desde GitHub. Un test avisa si está desactualizado.
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";
import { build, createServer } from "vite";
import { describeStories } from "./describe.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const entry = { index: join(root, "src/components/index.ts"), copy: join(root, "src/copy/index.ts") };
const jsx = { oxc: { jsx: { runtime: "automatic", development: false } } };

async function buildJs(outDir) {
  await build({
    root,
    configFile: false,
    logLevel: "warn",
    publicDir: false,
    ...jsx,
    build: {
      outDir,
      emptyOutDir: false,
      target: "es2022",
      minify: false,
      lib: { entry, formats: ["es"], fileName: (_format, name) => `${name}.js` },
      rollupOptions: {
        external: [/^(react|react-dom|lucide-react)($|\/)/],
        output: { banner: "// Generado por `npm run build:components` desde src/. No lo edites a mano." },
      },
    },
  });
}

function buildTypes(outDir) {
  const { config } = ts.readConfigFile(join(root, "tsconfig.json"), ts.sys.readFile);
  const { options } = ts.convertCompilerOptionsFromJson(config.compilerOptions, root);
  const program = ts.createProgram(Object.values(entry), {
    ...options,
    noEmit: false,
    declaration: true,
    emitDeclarationOnly: true,
    allowImportingTsExtensions: false,
    rootDir: join(root, "src"),
    outDir,
    newLine: ts.NewLineKind.LineFeed,
  });
  const result = program.emit(undefined, (file, text) => {
    // Con extensión, los tipos se encuentran con cualquier `moduleResolution` de la app.
    const code = text.replace(/((?:from |import\()")(\.{1,2}\/[^"]+)(")/g, "$1$2.js$3");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, code);
  });
  const errors = [...ts.getPreEmitDiagnostics(program), ...result.diagnostics];
  if (errors.length) throw new Error(ts.formatDiagnostics(errors, { getCanonicalFileName: (f) => f, getCurrentDirectory: () => root, getNewLine: () => "\n" }));
}

/**
 * Las stories importan `.storybook/preview`, que solo funciona en el navegador. Para leer sus datos basta con
 * que `preview.meta()` y `meta.story()` los guarden, con la misma forma que en Storybook.
 */
const previewStub = {
  name: "humanist:preview-stub",
  enforce: "pre",
  resolveId: (id) => (id.endsWith("/.storybook/preview") ? "\0preview-stub" : undefined),
  load: (id) =>
    id === "\0preview-stub"
      ? `const story = (input, meta) => ({ input, meta, extend: (more) => story({ ...input, ...more }, meta) });
export default { meta: (input) => ({ input, story(data = {}) { return story(typeof data === "function" ? { render: data } : data, this); } }) };`
      : undefined,
};

async function buildCatalog(outDir) {
  const server = await createServer({
    root,
    configFile: false,
    logLevel: "error",
    appType: "custom",
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    plugins: [previewStub],
    ...jsx,
  });
  try {
    const names = readdirSync(join(root, "src/components"), { withFileTypes: true })
      .filter((d) => d.isDirectory() && /^[A-Z]/.test(d.name))
      .map((d) => d.name)
      .sort();
    const known = Object.keys(await server.ssrLoadModule("/src/components/index.ts"));
    const components = [];
    for (const name of names) {
      const stories = await server.ssrLoadModule(`/src/components/${name}/${name}.stories.tsx`);
      components.push(describeStories(name, stories, known));
    }
    writeFileSync(join(outDir, "components.json"), JSON.stringify(components, null, 2) + "\n");
  } finally {
    await server.close();
  }
}

export async function buildComponents(outDir = join(root, "lib")) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  await Promise.all([buildJs(outDir), buildCatalog(outDir)]);
  buildTypes(join(outDir, "types"));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.env.NODE_ENV = "production";
  const outDir = process.argv[2] ? resolve(process.argv[2]) : undefined;
  await buildComponents(outDir);
  const { length } = JSON.parse(readFileSync(join(outDir ?? join(root, "lib"), "components.json"), "utf8"));
  console.log(`Componentes compilados: ${length}`);
}
