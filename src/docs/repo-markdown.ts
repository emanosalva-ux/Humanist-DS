/** Lo que va desde el primer `## `: el título y la intro del archivo los pone la página. */
export const fromFirstSection = (source: string) => {
  const text = source.replace(/\r\n/g, "\n");
  const start = text.search(/^## /m);
  return start < 0 ? text : text.slice(start);
};
