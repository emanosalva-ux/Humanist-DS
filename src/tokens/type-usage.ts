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

/**
 * Uso propio de una variante de peso, cuando difiere del uso general de su
 * tamaño. Clave: `<tamaño>/<peso>`. Sin entrada, la variante hereda el uso del
 * tamaño (el peso solo cambia el énfasis).
 */
export const TYPE_VARIANT_USAGE: Record<string, string> = {
  "sm/semibold": "Tablas, botones, badges y otros componentes",
  "sm/bold": "Cuerpos de texto y labels de campos",
};
