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
  xl: "Cifras y encabezados de bloque",
  "2xl": "Cifras y encabezados de bloque grandes",
  "3xl": "Display: cifras destacadas, portadas",
  "4xl": "Display: cifras destacadas, portadas",
  "5xl": "Display: el tamaño más grande, portadas",
  h1: "Título de pantalla",
  h2: "Título de sección",
};
