/**
 * Lo que se muestra de un archivo del repositorio: desde el primer `## ` (el título y la
 * intro los pone la página) y sin la sección `## Sin publicar` del CHANGELOG, que solo
 * interesa en el repositorio. Al publicar una versión, `/release` le pone su número y sale sola.
 */
export const publicSections = (source: string) => {
  const text = source.replace(/\r\n/g, "\n").replace(/^## Sin publicar\n[\s\S]*?(?=^## |(?![\s\S]))/m, "");
  const start = text.search(/^## /m);
  return start < 0 ? text : text.slice(start);
};
