import { slug } from "./names";

/** Nombres que Windows no permite usar como archivo. */
const RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)$/;

export const isValidFile = (file: string): boolean => /^[a-z0-9-]{1,60}$/.test(file) && !RESERVED.test(file);

/** Nombre de archivo para un proyecto nuevo, que no choque con los que ya hay. */
export function freeFile(name: string, taken: readonly string[]): string {
  const base = slug(name.replaceAll("_", " ")).slice(0, 50) || "proyecto";
  const free = (file: string) => isValidFile(file) && !taken.includes(file);
  let file = base;
  for (let n = 2; !free(file); n++) file = `${base}-${n}`;
  return file;
}
