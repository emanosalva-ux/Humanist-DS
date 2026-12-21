/**
 * Para qué sirve cada estilo de texto. La documentación lo muestra como una
 * columna de la tabla generada, y un test exige que todo estilo de texto
 * tenga su uso.
 *
 * El uso se escribe como regla (cuándo aplica); los componentes, solo como
 * ejemplo.
 */
export const TYPE_USAGE: Record<string, string> = {
  xs: "Captions, helpers y metadatos. Nunca para texto principal",
  sm: "Interfaz densa: texto de controles y datos en poco espacio. Ej.: tabla, label, campo",
  base: "Cuerpo por defecto",
  lg: "Texto destacado",
  h1: "Título de pantalla",
  h2: "Título de sección",
  h3: "Título de subsección. Ej.: grupo de campos de un formulario largo",
};

/**
 * Uso propio de una variante de peso, cuando difiere del uso general de su
 * tamaño. Clave: `<tamaño>/<peso>`. Sin entrada, la variante hereda el uso del
 * tamaño (el peso solo cambia el énfasis).
 */
export const TYPE_VARIANT_USAGE: Record<string, string> = {
  "sm/semibold": "Texto dentro de un componente: acciones, celdas y estados. Ej.: botón, tabla, badge",
  "sm/bold": "Énfasis dentro de un cuerpo de texto y etiqueta que nombra un campo",
};
