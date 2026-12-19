/**
 * Para qué sirve cada token de layout. La documentación lo muestra como una
 * columna de la tabla generada, y un test exige que todo token de layout
 * tenga su uso (un token sin uso no debería existir).
 */
export const LAYOUT_USAGE: Record<string, string> = {
  "content-sm": "Contenido enfocado: formularios",
  "content-md":
    "Contenido enfocado: menús y tablas de menos de 4 columnas (pantallas tipo menú con muchos registros que pueden seguir creciendo)",
  "content-lg": "Contenido amplio: dashboards, consultas y vistas con datos más densos, sin tablas de 4 o más columnas",
  "content-full": "Contenido muy amplio: tablas de 4 o más columnas, calendarios",
  sidebar: "Columna lateral del marco de la aplicación",
  "sidebar-wide": "Columna lateral ancha",
  "overlay-xs": "Popovers y menús amplios",
  "overlay-sm": "Sheets (paneles laterales)",
  "overlay-md": "Toasts",
  "overlay-lg": "Modales y diálogos",
  "overlay-max-height": "Alto máximo de cualquier overlay",
};
