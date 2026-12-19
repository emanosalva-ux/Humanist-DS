/**
 * Para qué sirve cada estilo de texto. La documentación lo muestra como una
 * columna de la tabla generada, y un test exige que todo estilo de texto
 * tenga su uso.
 */
export const TYPE_USAGE: Record<string, string> = {
  xs: "Captions, helpers y metadatos. Nunca para texto principal",
  sm: "Interfaz densa: tablas, labels, campos",
  base: "Cuerpo por defecto",
  lg: "Texto destacado",
  h1: "Título de pantalla",
  h2: "Título de sección",
};
