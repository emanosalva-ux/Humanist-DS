import { createHash, randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { isValidFile } from "../core/files";
import { fromJson } from "../core/json";

export interface Stored {
  file: string;
  json: string;
  /** Huella del contenido: detecta si el archivo cambió desde que se abrió. */
  revision: string;
}

export interface Listed {
  file: string;
  name: string;
  error?: string;
}

export const revisionOf = (json: string) => createHash("sha256").update(json).digest("hex");

const missing = (e: unknown) => (e as NodeJS.ErrnoException).code === "ENOENT";

/** Escribe aparte y renombra: un corte a medias no deja el archivo dañado. */
export async function replaceFile(dir: string, name: string, content: string): Promise<void> {
  await mkdir(dir, { recursive: true });
  const temp = join(dir, `.${name}.${randomUUID()}.tmp`);
  try {
    await writeFile(temp, content, "utf8");
    await rename(temp, join(dir, name));
  } catch (e) {
    await rm(temp, { force: true });
    throw e;
  }
}

export function createStore(dir: string) {
  const pathOf = (file: string) => {
    if (!isValidFile(file)) throw new Error(`Nombre de archivo no válido: ${file}`);
    return join(dir, `${file}.json`);
  };

  async function read(file: string): Promise<Stored | undefined> {
    const path = pathOf(file);
    try {
      const json = await readFile(path, "utf8");
      return { file, json, revision: revisionOf(json) };
    } catch (e) {
      if (missing(e)) return undefined;
      throw e;
    }
  }

  async function list(): Promise<Listed[]> {
    let entries: string[];
    try {
      entries = await readdir(dir);
    } catch (e) {
      if (missing(e)) return [];
      throw e;
    }
    const files = entries
      .filter((f) => f.endsWith(".json"))
      .map((f) => f.slice(0, -".json".length))
      .filter(isValidFile)
      .sort();
    const stored = await Promise.all(files.map(read));
    return stored
      .filter((s) => s !== undefined)
      .map(({ file, json }) => {
        const r = fromJson(json);
        return r.ok ? { file, name: r.project.name } : { file, name: file, error: r.error };
      });
  }

  async function writeNow(file: string, json: string, revision: string | null): Promise<Stored | "conflict"> {
    const current = await read(file);
    if ((current?.revision ?? null) !== revision) return "conflict";
    await replaceFile(dir, `${file}.json`, json);
    return { file, json, revision: revisionOf(json) };
  }

  // Los guardados van de uno en uno: comparar la revisión y escribir es un solo paso.
  let queue: Promise<unknown> = Promise.resolve();
  function write(file: string, json: string, revision: string | null): Promise<Stored | "conflict"> {
    const result = queue.then(() => writeNow(file, json, revision));
    queue = result.catch(() => {});
    return result;
  }

  return { list, read, write };
}
