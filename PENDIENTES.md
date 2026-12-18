# Pendientes · Humanist DS

Registro de lo que falta por hacer o decidir. Marca `[x]` al completar y
agrega la fecha. Si algo se descarta, muévelo a "Descartado" con el motivo.

> Fuente de verdad de los tokens: `src/styles/theme.css`.
> Los tokens de Figma están congelados desde el 18-12-2026.

---

## 1. Tokens

### Por definir
- [ ] **Tipografía Mobile.** El modo Mobile de la colección `typography` no
      está trabajado (interlineados distintos y pesos 450/550/650/750).
      Al definirlo, agregarlo en la sección 5.2 de `theme.css`.
- [ ] **Espacio entre párrafos.** Figma define 12/16/20/24px según el tamaño
      de texto. Hoy se aplica a mano con `space-y-*`. Decidir si hace falta
      una utilidad tipo `prose`.

### Contraste (WCAG AA)
- [ ] Verificar en Storybook, con tests automáticos, los pares corregidos el
      18-12-2026 (ver "Completado") y los bordes de acento en modo oscuro,
      que no se revisaron.

---

## 2. Figma

- [ ] **Publicar la librería** para que los archivos que la usan reciban los
      cambios de esta etapa (renombres, colección `layout`, vínculos nuevos).
      Lo hace el equipo de diseño desde el archivo.
- [ ] **Página Foundations:** la documentación está escrita a mano y
      desactualizada (mostraba tokens que ya no existen). Reemplazarla por
      las páginas de tokens de Storybook.
- [ ] **Playground:** 5 frames de Sidebar desvinculados del componente y una
      instancia huérfana (Calendar/Day). Limpiar o ignorar.

---

## 3. Storybook

- [ ] Configurar Storybook 10 con React, Vite, Tailwind 4 y `theme.css`.
- [ ] Selector de modo claro/oscuro en la barra (`data-theme`).
- [ ] Páginas de tokens generadas automáticamente desde `theme.css`:
      colores por grupo (con su valor en cada modo), tipografía, radios,
      sombras y layout.
- [ ] Tests de contraste automáticos (ver sección 1).
- [ ] Nota en la página de colores: `action/secondary-hover` y
      `action/secondary-small` tienen el mismo valor a propósito (superficie
      amplia vs. pequeña). No son un duplicado.
- [ ] Cargar la fuente Manrope (@font-face o Google Fonts) en Storybook y en
      la app.

---

## 4. Componentes

- [ ] **Chart:** implementar los patrones `chart/pattern/primary-1…6`
      (paint styles de Figma).
- [ ] **Skeleton:** implementar el gradiente `Skeleton Loading`.
- [ ] Al construir cada componente, revisar en Figma que no tenga valores
      escritos a mano en lugar de variables.
- [ ] Recordatorio de criterio: los anchos propios de un componente
      (Card/Panel 312, Tooltip 280, Contextual Menu 240, Date Picker 256)
      van dentro del componente con la escala numérica (`w-78`), no en
      `layout`.

---

## 5. Después

- [ ] Migración de Figma a Paper (Paper lee las variables CSS de `theme.css`).

---

## Completado

- [x] Auditoría de tokens en Figma y limpieza (renombres `base` → `default`,
      `-event` → `-hover`, `light-blue` → `blue`, eliminación de
      `surface-2`, alias rotos corregidos). · 12-2026
- [x] Colección `layout` con escala nominal: `content`, `sidebar`, `panel`. · 12-2026
- [x] `theme.css` generado desde Figma y verificado con Tailwind 4. · 18-12-2026
- [x] Contraste corregido en `theme.css` y en Figma (texto y bordes de
      feedback en oscuro, fondos sólidos success/info, texto oscuro sobre
      warning, caption, placeholder, link, acentos primary/gray/on-primary en
      oscuro y anillo de foco, ahora sin desenfoque). · 18-12-2026
- [x] Renombres: `on-color/base` → `on-color/default`, `chart/light-blue` →
      `chart/blue` (y su `-active`). · 18-12-2026
- [x] Peso 900 eliminado (Manrope llega hasta 800). En Figma, `heading/.XXL`
      y los títulos de portada pasaron a `weight/bold`, que es como ya se
      veían. · 18-12-2026

## Descartado

- Escala por tallas (`panel-xs…xl`) para layout: se eligió la escala nominal.
- Token `card/rail`: el ancho de Card/Panel es propio del componente.
