# Pendientes · Humanist DS

Registro de lo que falta por hacer o decidir. Marca `[x]` al completar y
agrega la fecha. Si algo se descarta, muévelo a "Descartado" con el motivo.

> Fuente de verdad de los tokens: `src/styles/theme.css`.

---

## 1. Tokens

### Por definir
- [x] **Página de Tipografía rediseñada:** resumen, pesos, tabla con muestra real y
      conmutador Desktop/Mobile (títulos aparte), párrafos de lectura. Los usos
      (`src/tokens/type-usage.ts`) son texto mío: pendiente de tu revisión. · 19-12-2026
- [x] **Tipografía reducida a los estilos que existen:** `text-xs/sm/base/lg` y
      `text-h1/h2`. Se quitaron `text-xl … text-5xl` (sin estilo de diseño); se
      añaden cuando exista su estilo.  · 19-12-2026
- [x] **Wiki reorganizada** en Getting started, Foundations, Tokens, Guides y Reference
      (Border y Radius separados; títulos en inglés; Glossary, Changelog, Installation,
      Quick start, Language, Overview, How to add a token y Dark mode). Textos escritos
      por mí que conviene que revises: reglas de Border, Installation, Glossary y
      Changelog. · 19-12-2026
- [x] **Tipografía Mobile** definida en `theme.css` (sección 5.9, bajo 640px).
      18-12-2026.
- [x] **Capa de primitivos de medida y opacidad:** `--scale-*` (1 a 1440, más
      `scale-0` y `scale-full`) y `--alpha-*` (0 a 100 de 5 en 5). Espaciado,
      radios, sombras y layout apuntan a la escala; los alphas de `color-mix()`
      y `--opacity-disabled` a la opacidad. · 19-12-2026
- [x] **Espaciado cerrado:** 17 pasos de 2 a 96 px con la numeración de Tailwind;
      lo que no está en la lista no se genera. `p-[6px]` queda como vía de
      escape documentada como no ideal. · 19-12-2026
- [x] **Nombres de Tailwind donde hay equivalente:** `shadow-xs…lg` (+
      `shadow-md-left`), `ease-out`/`ease-in`, `text-base`, `rounded-full`. · 19-12-2026
- [x] **Layout en dos marcos:** página (`content-*`, `sidebar*`) y overlays
      (`overlay-xs…lg`, `max-h-overlay`), sin nombres de componente.
      `popover-wide` (504) y `sheet-wide` (488) se absorbieron en las tallas
      vecinas. · 19-12-2026
- [x] **Bordes:** nombres de Tailwind (`border`, `border-2`…); la relación con
      la escala se documenta, sin test (Tailwind fija el valor). · 19-12-2026
- [x] **Uso de `sidebar-wide`:** definido por regla, no por componente: solo
      cuando el contenido de la columna no cabe en `sidebar` sin truncarse ni
      partirse en dos líneas. Reglas en Foundations/Layout ("Reglas de las
      columnas") y texto en `src/tokens/layout-usage.ts`. Texto mío: pendiente
      de tu revisión. · 19-12-2026
- [x] **Reglas de las tallas de overlay:** la talla (`overlay-xs…lg`) se decide
      por comportamiento (anclado, pegado a un borde, aviso temporal, centrado y
      bloqueante), con componentes solo como ejemplo. Tabla en Foundations/Layout
      ("Reglas de los overlays") y textos en `layout-usage.ts`. Texto mío:
      pendiente de tu revisión. · 19-12-2026
- [ ] **Anchos propios de componentes:** decidir en la fase de componentes qué
      anchos propios (Card/Panel 312, Tooltip 280…) se tokenizan.

- [x] **Usos reescritos como reglas en el resto de la documentación:** Shadows,
      Radius, Motion (la animación del sidebar pasa a "entrada desde un
      borde"), Accessibility (foco de campos, Esc) y `type-usage.ts`. Texto mío:
      pendiente de tu revisión. · 19-12-2026
- [x] **Sufijo `-small`:** aplica a componentes de 24 px o menos de alto
      o de ancho (basta una); si ambas medidas superan 24 px, el token sin sufijo. Documentado en Color tokens.
      · 19-12-2026

> **Criterio para los usos:** el uso de un token se documenta como regla
> (cuándo aplica), no como lista de componentes. Los componentes se citan solo
> como ejemplo.

### Contraste (WCAG AA)
- [x] Tests automáticos de contraste (`src/tokens/contrast-pairs.ts`, `npm test`)
      sobre texto (4.5:1) y bordes funcionales/foco (3:1), en ambos modos.
      18-12-2026.
- [x] Bordes de acento en oscuro y `border-action-default` en claro corregidos.
      18-12-2026.
- [x] **Placeholder:** no está exento de contraste (WCAG 1.4.3). Solo va sobre
      `surface`; en claro pasó de neutral-500 (4.27:1) a neutral-600 (6.01:1),
      igual que `caption`. · 19-12-2026
- [x] **Alphas de acento:** `background-accent-green/gray-alpha` pasaron a
      `chart-green-alpha` y `chart-gray-alpha` (solo son rellenos de gráficos),
      y su par de contraste con texto dejó de aplicar. · 19-12-2026
- [x] **`page-2`:** solo lleva `foreground-action-default` y
      `foreground-action-primary-hover`; el resto del texto se mide sobre
      `page-1`, `surface` y `raised`. · 19-12-2026
- [x] **`background-raised` en oscuro:** pasó de neutral-950 a neutral-900, el mismo
      color que `page-1`, como ya ocurría en claro. Lo separa de la página la
      sombra, no el fondo. · 19-12-2026
- [x] **Sombras más marcadas:** `--effect-shadow-*` subieron de opacidad. Claro:
      10 / 15 / 25 % (antes 5 / 10 / 15). Oscuro: 40 / 60 / 80 % (antes
      10 / 15 / 20), porque con `raised` igual a `page-1` la sombra es lo
      único que lo separa de la página. La tabla de Opacidad en Scale ahora
      lee quién usa cada paso de `theme.css`. · 19-12-2026
- [x] **`foreground-on-color-caption`:** pasó de neutral-300 (3.77:1 sobre
      `action-base-solid`) a neutral-200 (5.09:1), el color que se probó en
      Figma (#C4C7CC). Ya no quedan fallos de contraste conocidos. · 19-12-2026
- [x] **Fondos de `foreground-on-color-*`:** van sobre colores sólidos o
      saturados (`action-base-solid`); documentado en Foundations/Colors.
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
      `npx playwright install chromium`). La activación de `a11y.test: "error"`
      está en Componentes. 18-12-2026
- [x] Tests: ningún `--palette-` fuera de `theme.css`; las utilidades de
      Humanist compilan con el reset de `--color-*`. 18-12-2026
- [x] Workflow de GitHub Pages (`.github/workflows/storybook.yml`). 18-12-2026
- [ ] **Activar Pages:** Settings → Pages → Source: "GitHub Actions". Se publica
      al hacer push a `main`: https://emanosalva-ux.github.io/Humanist-DS/
- [x] **Tabla de equivalencias:** variable CSS ↔ clase ↔ valor, generada de
      `theme.css`. (El mapa con nombres de Figma y `STRICT_FIGMA_MAP` se
      retiraron el 19-12-2026.)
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
      `font-*` y están en Foundations/Typography.
      · 18-12-2026
- [x] **Guías de diseño pasadas a Storybook, con nombres de código.** Storybook
      es la única fuente: no hay copia en Markdown. Los `.md` originales (en otro
      repo) quedan obsoletos y se pueden retirar. · 18-12-2026

- [ ] **Distribución de los tokens:** hoy no es un paquete de npm (`private: true`);
      Installation lo dice. Decidir cómo se consume en una app.

---

## 3. Componentes

- [ ] **Sección Components en Storybook:** crearla cuando exista el primer
      componente (Overview, Usage, Props y Accessibility por componente).
- [ ] **Activar `a11y.test: "error"`** en Storybook cuando haya componentes.
- [ ] **Chart:** implementar los patrones de las series `chart-primary-1…6`.
- [ ] **Skeleton:** implementar el gradiente `Skeleton Loading`.
> **Criterio:** los anchos propios de un componente (Card/Panel 312,
> Tooltip 280, Contextual Menu 240, Date Picker 256) no van en `layout`. No
> caben en la lista de espaciado (máx. 96 px): se resuelven al construir el
> componente. La decisión de cuáles se tokenizan está en Tokens.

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

- Escala por tallas para layout por componente (`panel-xs…xl`, `popover-wide`,
  `sheet-wide`): se sustituyó por dos marcos con tallas neutras.
- Colección `dimension` genérica: la sustituyen la escala primitiva y los
  tokens de layout por rol.
- `shadow-elevation-1…4`, `ease-enter`/`ease-exit` y `text-md`: se renombraron
  a los nombres de Tailwind.
- Test de anchos de borde contra la escala: Tailwind los fija, solo se documenta.
- Token `card/rail`: el ancho de Card/Panel es propio del componente.
