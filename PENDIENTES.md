# Pendientes · Humanist DS

Registro de lo que falta por hacer o decidir. Marca `[x]` al completar y
agrega la fecha. Si algo se descarta, muévelo a "Descartado" con el motivo.

> Fuente de verdad de los tokens: `src/styles/theme.css`.
> Los tokens de Figma están congelados desde el 18-12-2026.

---

## 1. Tokens

### Por definir
- [x] **Tipografía Mobile** definida en `theme.css` (sección 5.9, bajo 640px).
      18-12-2026. Falta replicarla en el modo Mobile de la colección
      `typography` de Figma (ver sección 2).
- [ ] **Espacio entre párrafos.** Figma define 12/16/20/24px según el tamaño
      de texto. Hoy se aplica a mano con `space-y-*`. Decidir si hace falta
      una utilidad tipo `prose`.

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
- [ ] **Confirmar sobre qué fondos va `foreground-on-color-*`.** Se asumió
      `action-base-solid`; si se usa sobre otros, agregar los pares.

---

## 2. Figma

- [x] **Replicar en Figma los cambios de esta etapa:** `border/action/default`
      (claro), `border/accent/*` (oscuro) y el modo Mobile de `typography`.
      · 18-12-2026. En Mobile se sobrescribieron `size/lg…5xlg` y todos los
      `line-height/*` (antes: xsm 14, md 22, lg 24… no coincidían con
      `theme.css`). Los pesos Mobile (450/550/650/750) ya estaban.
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
- [ ] **Sin equivalente en código, no documentado aún:** text styles
      (`heading/*`, `body/*`, tamaños display), `paragraph-spacing`, duraciones
      como tokens propios (hoy son clases `duration-*` de Tailwind), y las piezas
      de sombra (`effects/blur|spread|offset`).
- [ ] **Corregir los `.md` originales** donde difieren del código:
      `surface-1/2` → `surface`; `foreground/base` y `border/base` → `default`;
      `-event` → `-hover`; `light-blue` → `blue`; colección `breakpoints` →
      `typography`; peso `black` (eliminado); paleta de 19 tonos → los 8 que
      existen; en oscuro `page-1` = neutral-900 y `surface` = neutral-850
      (no 850/800); foco = `effect-focus` (no `border/action/primary-event`);
      clases `text-heading-h1`, `p-level-N`, `shadow-focus-ring`,
      `var(--hs-motion-…)` no existen; `border/caption` figura como par pendiente
      pero está exento por decorativo (decidido: exento, 18-12-2026).
- [ ] **Nombres de Figma que difieren de la guía:** `effects/color/*` (la guía
      dice `effects/shadow/color/*`).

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

- Despliegue de Pages desde la rama de trabajo (`workflow_dispatch`): solo se
  publica desde `main`.

- Escala por tallas (`panel-xs…xl`) para layout: se eligió la escala nominal.
- Token `card/rail`: el ancho de Card/Panel es propio del componente.
