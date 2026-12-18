# Pendientes · Humanist DS

Registro de lo que falta por hacer o decidir. Marca `[x]` al completar y
agrega la fecha. Si algo se descarta, muévelo a "Descartado" con el motivo.

> Fuente de verdad de los tokens: `src/styles/theme.css`.

---

## 1. Tokens

### Por definir
- [x] **Tipografía Mobile** definida en `theme.css` (sección 5.9, bajo 640px).
      18-12-2026.

### Contraste (WCAG AA)
- [x] Tests automáticos de contraste (`src/tokens/contrast-pairs.ts`, `npm test`)
      sobre texto (4.5:1) y bordes funcionales/foco (3:1), en ambos modos.
      18-12-2026.
- [x] Bordes de acento en oscuro y `border-action-default` en claro corregidos.
      18-12-2026.
- [ ] **Fallos conocidos por decidir** (registrados como `known` en
      `contrast-pairs.ts`; el test avisa cuando se arreglen):
      - `foreground-placeholder` (claro) sobre `page-2` 4.38:1 y `surface`
        4.27:1. Subirlo a neutral-600 lo iguala con `caption`.
      - `foreground-accent-green` sobre `accent-green-alpha` (claro, sobre
        `surface`) 4.26:1.
      - `foreground-on-color-caption` sobre `action-base-solid` 3.77:1 en
        ambos modos (`on-color-*` no cambia entre modos).
- [x] **Fondos de `foreground-on-color-*`:** van sobre colores sólidos o
      saturados (`action-base-solid`); documentado en Foundations/Colores.
      · 18-12-2026

---

## 2. Storybook

- [x] Storybook 11 con React, Vite 8, Tailwind 4 y `theme.css`. 18-12-2026
      (se eligió la 11 en lugar de la 10, que ya no es la última).
- [x] Selector de modo claro/oscuro en la barra (`data-theme`), también en las
      páginas de documentación. 18-12-2026
- [x] Páginas de tokens generadas desde `theme.css`: colores, tipografía,
      radios, sombras, layout y motion. 18-12-2026
- [x] Nota en Colores: `secondary-hover` y `secondary-small` coinciden a
      propósito. 18-12-2026
- [x] Manrope variable (200–800) autoalojada, `src/styles/fonts.css`. 18-12-2026
- [x] `addon-a11y` y `addon-vitest` instalados (`npm run test:stories`, requiere
      `npx playwright install chromium`). Falta activar `a11y.test: "error"`
      cuando haya componentes. 18-12-2026
- [x] Tests: ningún `--palette-` fuera de `theme.css`; las utilidades de
      Humanist compilan con el reset de `--color-*`. 18-12-2026
- [x] Workflow de GitHub Pages (`.github/workflows/storybook.yml`). 18-12-2026
- [ ] **Activar Pages:** Settings → Pages → Source: "GitHub Actions". Se publica
      al hacer push a `main`: https://emanosalva-ux.github.io/Humanist-DS/
- [x] **Tabla de equivalencias:** `src/tokens/figma-map.json` completo (164
      tokens) y `STRICT_FIGMA_MAP=1` activo en CI. · 18-12-2026
- [x] **Páginas Paleta y Espaciado** (espaciado = escala de Tailwind, sin tokens
      nuevos; los anchos de pantalla de Figma son tamaños de lienzo, no se documentan).
      · 18-12-2026
- [x] **Guías de la documentación en Storybook** (color, tipografía, forma,
      elevación, espaciado, motion, accesibilidad, iconografía en Foundations;
      nomenclatura, contenido y hotkeys en Guías). Siempre con nombres de código.
      · 18-12-2026
- [x] **Duraciones:** se quedan como clases `duration-*` de Tailwind (confirmado).
      · 18-12-2026
- [x] **Text styles:** no hacen falta tokens nuevos; se componen con `text-*` +
      `font-*` y están en Foundations/Tipografía.
      · 18-12-2026
- [x] **Guías de diseño pasadas a Storybook, con nombres de código.** Storybook
      es la única fuente: no hay copia en Markdown. Los `.md` originales (en otro
      repo) quedan obsoletos y se pueden retirar. · 18-12-2026

---

## 3. Componentes

- [ ] **Chart:** implementar los patrones de las series `chart-primary-1…6`.
- [ ] **Skeleton:** implementar el gradiente `Skeleton Loading`.
- [ ] Recordatorio de criterio: los anchos propios de un componente
      (Card/Panel 312, Tooltip 280, Contextual Menu 240, Date Picker 256)
      van dentro del componente con la escala numérica (`w-78`), no en
      `layout`.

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

- Despliegue de Pages desde la rama de trabajo (`workflow_dispatch`): solo se
  publica desde `main`.

- Escala por tallas (`panel-xs…xl`) para layout: se eligió la escala nominal.
- Token `card/rail`: el ancho de Card/Panel es propio del componente.
