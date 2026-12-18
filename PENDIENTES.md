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
21 de 43 pares revisados fallan en al menos un modo. Corregir en la fase
de Storybook, con tests automáticos.
- [ ] **Anillo de foco** (lo más crítico): 1.35 en claro / 2.07 en oscuro.
      Decidir también si se conserva el desenfoque de 2px de Figma
      (`ring-2` no lo tiene).
- [ ] **Texto de feedback** no cambia en modo oscuro (error en oscuro: 2.13
      sobre la página). En claro: warning 2.89, success 3.69, info 3.98.
- [ ] **Blanco sobre feedback sólido:** success 3.43, warning 2.77, info 3.68.
- [ ] **Caption** en oscuro: 3.71.
- [ ] **Placeholder:** 3.20 en claro / 2.64 en oscuro.
- [ ] **Link** en claro: 3.98.
- [ ] **Acentos en oscuro:** primary 4.40, gray 4.18, on-primary 3.27.
- [ ] **on-green** en claro: 3.43.

### Nombres
- [ ] `foreground/on-color/base` sigue llamándose `base`; el resto del sistema
      usa `default`. Decidir si se renombra (`text-on-color-default`).
- [ ] `chart/light-blue` y `chart/light-blue-active` conservan `light-blue`,
      mientras que los acentos ya usan `blue`. Decidir si se unifica.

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

## Descartado

- Escala por tallas (`panel-xs…xl`) para layout: se eligió la escala nominal.
- Token `card/rail`: el ancho de Card/Panel es propio del componente.
