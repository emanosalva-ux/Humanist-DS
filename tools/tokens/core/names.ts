/** Nombre de variable: "Fondo/Página 1" → "fondo-pagina-1". Vacío si no queda nada aprovechable. */
export function slug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Por qué no vale un nombre, o undefined si vale. Con `path`, admite grupos separados por "/". */
export function nameError(name: string, opts: { path: boolean }): string | undefined {
  if (!name.trim()) return "Escribe un nombre";
  if (!opts.path && name.includes("/")) return "El nombre no puede llevar /";
  if (/[.{}]/.test(name)) return "El nombre no puede llevar puntos ni llaves";
  for (const part of name.split("/")) {
    if (!part.trim()) return "Escribe un nombre a cada lado de /";
    if (part.trim().startsWith("$")) return "El nombre no puede empezar por $";
    if (!slug(part)) return `«${part}» necesita al menos una letra o un número`;
  }
  return undefined;
}

/** El nombre, o el nombre con un número si ya está en uso: "Modo", "Modo 2"… */
export function freeName(base: string, taken: readonly string[]): string {
  const used = new Set(taken.map(slug));
  let name = base;
  for (let n = 2; used.has(slug(name)); n++) name = `${base} ${n}`;
  return name;
}
