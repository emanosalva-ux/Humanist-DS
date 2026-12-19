/**
 * Para qué sirve cada token de layout. La documentación lo muestra como una
 * columna de la tabla generada, y un test exige que todo token de layout
 * tenga su uso (un token sin uso no debería existir).
 *
 * El uso se escribe como regla (cuándo aplica), no como lista de componentes:
 * así sigue siendo válido cuando aparezcan componentes nuevos.
 */
export const LAYOUT_USAGE: Record<string, string> = {
  "content-sm": "Contenido enfocado: formularios",
  "content-md":
    "Contenido enfocado: menús y tablas de menos de 4 columnas (pantallas tipo menú con muchos registros que pueden seguir creciendo)",
  "content-lg": "Contenido amplio: dashboards, consultas y vistas con datos más densos, sin tablas de 4 o más columnas",
  "content-full": "Contenido muy amplio: tablas de 4 o más columnas, calendarios",
  sidebar: "Columna lateral del marco de la aplicación",
  "sidebar-wide":
    "Columna lateral cuyo contenido no cabe en sidebar sin truncarse ni partirse en dos líneas (etiquetas largas, filtros, campos de formulario). Por defecto, sidebar",
  "overlay-xs":
    "Overlay anclado al elemento que lo abre, con contenido breve: opciones, acciones o un dato. No bloquea la página. Ej.: popover, menú",
  "overlay-sm":
    "Panel pegado a un borde de la pantalla para consultar o editar algo sin salir de la página. Ej.: sheet",
  "overlay-md":
    "Aviso temporal que no bloquea la página ni exige respuesta, y se cierra solo o con una acción. Ej.: toast",
  "overlay-lg":
    "Overlay centrado que bloquea la página hasta que se toma una decisión o se termina una tarea. Ej.: modal, diálogo",
  "overlay-max-height":
    "Alto máximo de cualquier overlay; si el contenido lo supera, el desplazamiento ocurre dentro del overlay",
};
