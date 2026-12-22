import { execFile } from "node:child_process";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { parseTheme } from "../../../src/tokens/parse-theme";
import type { Project } from "../core/model";
import { planUpdate, type Change } from "../humanist/humanist";
import { replaceFile, revisionOf } from "./store";

/** Dónde sigue apareciendo el nombre antiguo de un token renombrado. */
export interface Usage {
  name: string;
  files: string[];
}

export type Applied =
  | { ok: true; project: Project; usages: Usage[] }
  | { ok: false; status: 400 | 409; error: string };

export interface TestResult {
  ok: boolean;
  /** Tests que fallan, o el motivo por el que no se han podido pasar. */
  failed: string[];
}

const THEME = "src/styles/theme.css";

/** Lee y actualiza el theme.css del repositorio `root`. `out` guarda una copia del anterior. */
export function createHumanist(root: string, out: string) {
  async function read(): Promise<{ css: string; revision: string }> {
    const css = await readFile(join(root, THEME), "utf8");
    return { css, revision: revisionOf(css) };
  }

  async function applyNow(project: Project, revision: string): Promise<Applied> {
    const now = await read();
    if (now.revision !== revision)
      return { ok: false, status: 409, error: "theme.css cambió después de abrir esta ventana. Ciérrala y vuelve a revisar los cambios" };
    const plan = planUpdate(now.css, project);
    if (!plan.ok) return { ok: false, status: 400, error: plan.errors.join(". ") };
    if (plan.css !== now.css) {
      await replaceFile(out, "theme-anterior.css", now.css);
      await replaceFile(join(root, "src/styles"), "theme.css", plan.css);
    }
    return { ok: true, project: plan.project, usages: await findUsages(now.css, plan.changes) };
  }

  // De uno en uno, para que comparar y escribir sea un solo paso.
  let queue: Promise<unknown> = Promise.resolve();
  function apply(project: Project, revision: string): Promise<Applied> {
    const result = queue.then(() => applyNow(project, revision));
    queue = result.catch(() => {});
    return result;
  }

  async function findUsages(css: string, changes: Change[]): Promise<Usage[]> {
    const tokens = new Map(parseTheme(css).tokens.map((t) => [t.cssVar, t]));
    const names = changes
      .filter((c) => c.kind === "rename")
      .map((c) => ({ name: c.from.slice(2), words: [c.from.slice(2), ...(tokens.get(c.from)?.classes ?? [])] }))
      .map(({ name, words }) => ({ name, pattern: new RegExp(`(?<![\\w-])(--)?(${words.join("|")})(?![\\w-])`) }));
    if (!names.length) return [];
    const files = (await Promise.all(["src", ".storybook"].map(listFiles))).flat().filter((f) => f !== THEME);
    const texts = await Promise.all(files.map((f) => readFile(join(root, f), "utf8")));
    return names
      .map(({ name, pattern }) => ({ name, files: files.filter((_, i) => pattern.test(texts[i]!)) }))
      .filter((u) => u.files.length);
  }

  async function listFiles(folder: string): Promise<string[]> {
    const entries = await readdir(join(root, folder), { recursive: true }).catch(() => []);
    return entries
      .filter((f) => /\.(css|tsx?|mdx)$/.test(f))
      .map((f) => `${folder}/${f.replaceAll("\\", "/")}`)
      .sort();
  }

  /** Pasa los tests del repositorio, como `npm test`. */
  async function test(): Promise<TestResult> {
    const temp = await mkdtemp(join(tmpdir(), "tokens-tests-"));
    const report = join(temp, "tests.json");
    const args = [
      join(root, "node_modules/vitest/vitest.mjs"),
      "run",
      `--config=${join(root, "tools/tokens/server/vitest.config.ts")}`,
      "--reporter=json",
      `--outputFile=${report}`,
    ];
    try {
      // Termina con error si algún test falla: el resultado se lee del informe.
      await new Promise<void>((done) =>
        execFile(process.execPath, args, { cwd: root, timeout: 120_000, maxBuffer: 50 * 1024 * 1024 }, () => done()),
      );
      const { success, testResults } = JSON.parse(await readFile(report, "utf8")) as {
        success: boolean;
        testResults: Array<{ name: string; message: string; assertionResults: Array<{ status: string; fullName: string }> }>;
      };
      const failed = testResults.flatMap((file) => {
        const names = file.assertionResults.filter((t) => t.status === "failed").map((t) => t.fullName);
        return names.length || !file.message ? names : [`${basename(file.name)}: ${file.message.split("\n")[0]}`];
      });
      return { ok: success, failed };
    } catch {
      return { ok: false, failed: ["No se han podido pasar los tests. Prueba con npm test en la terminal"] };
    } finally {
      await rm(temp, { recursive: true, force: true });
    }
  }

  return { read, apply, test };
}
