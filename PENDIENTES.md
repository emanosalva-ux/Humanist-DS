# Pendientes · Humanist DS

Solo lo que falta por hacer o decidir. Al completar algo, bórralo y anota el
cambio en el mensaje del commit: el historial queda en git.

> Fuente de verdad de los tokens: los JSON de `tokens/`.

---

## Tokens en JSON

`theme.css` se genera desde los JSON de `tokens/` con `npm run build:tokens`.

- [ ] **Avisar a las apps** de lo que se sustituye al actualizar: la lista está en `CHANGELOG.md`. En especial, buscar los
      textos que heredan el peso de su contenedor: `text-base` y `text-sm` ahora traen peso normal.
- [ ] **Aviso de clases no permitidas en las apps:** aquí un test (`src/tokens/off-system.ts`) avisa de `border-3`,
      `duration-250`, `opacity-50`, `ease-linear` y `p-[6px]`, que Tailwind acepta y no son de Humanist. Dar a las apps la misma
      comprobación.
- [ ] **Descripciones de `radius`:** escribirlas al construir los componentes. Hay cinco
      usos en Foundations/Radius; faltan los de `lg` y `xl`. Después, quitar la
      excepción de `src/tokens/json.test.ts`.
- [ ] **Clase `focus-ring`:** al empezar los componentes, crearla con `@utility` para no
      repetir dos clases en cada uno: color `effect-focus` y grosor de 2 px, sin separación.
      El foco se dibuja solo con `outline`, porque `ring` no se ve en el modo de
      contraste alto de Windows. Cambiar entonces Foundations/Accessibility y el buscador
      de Catalog, que hoy usan las dos clases.
- [ ] **Descripciones de `shadow`:** escribir los usos y los ejemplos al construir los
      componentes. Los decididos: `xs`, segmento
      seleccionado de `SegmentedButton`; `sm`, dropdown, menú y popover; `md`, toast; `md-left`, sheet a la derecha; `lg`,
      modal y diálogo. Después, quitar la excepción
      de `src/tokens/json.test.ts`.
- [ ] **Descripciones de `duration`:** escribir los usos de 100, 200 y 400 al construir los componentes, y quitar la
      excepción de `src/tokens/json.test.ts`.
- [ ] **Estilos de texto:** al construir los componentes, aplicar lo que Tailwind no admite en `text-*`: `textWrap` en
      `Heading` y `Text`, y `paragraphSpacing` y `listSpacing` en quien agrupa párrafos y listas.
- [ ] **Columna lateral y overlays:** poner sus medidas en la página de cada componente cuando exista: columna lateral `w-72`
      (`w-80` si el contenido no cabe), popover y menú `w-80`, sheet `w-88`, toast `w-112`, modal `w-128`, y alto máximo
      `max-h-208` en todos los overlays.
- [ ] **Entrada de sidebar y sheet:** explicarla en la página de cada uno cuando exista. Se desplazan en horizontal todo su
      ancho, sin fundido: entran con `duration-300` y `ease-out`, y salen igual pero con `ease-in`.

## Componentes

- [ ] **Chart:** implementar los patrones de la escala `chart-scale-1…6`. Al construir los componentes, cambiar el
      enlace de «Examples» en Foundations/Charts color, que hoy va a Catalog, por el de sus páginas.
- [ ] **Skeleton:** construir `Skeleton`, `SkeletonText`, `SkeletonGroup` y
      `useSkeleton` según Guides/Skeleton loading (especificación y tests).
- [ ] **Tooltip, antes de tablas y cards:** construirlo y usarlo en `Text` y
      `Heading` para mostrar el texto cortado. Sustituye al `title` nativo, que
      no llega a teclado ni a pantallas táctiles.
- [ ] **AvatarGroup:** al construirlo, superponer los avatares del slot `avatars`
      con −12 px (`-space-x-3`), la única excepción a la escala de espaciado, y
      explicarla en su página.
- [ ] **Estado `loading` en los componentes de datos** (Card, List, Table, Chart),
      cuando se construyan: compuesto con las piezas del Skeleton sobre el
      layout del propio componente. Sin `CardSkeleton` ni similares.
- [ ] **Bloques de la documentación con componentes reales:** las páginas de
      Storybook se arman con piezas propias de `src/docs` (`Callout`, tablas,
      escalas…). Cuando exista el componente de Humanist equivalente, reemplazar
      la pieza por él, para que la documentación use los mismos componentes que
      el producto.
- [ ] **Tarjetas de Welcome:** `SectionCard` (en `src/docs/ui.tsx`) es
      provisional; reemplazarla por la tarjeta del sistema cuando exista y
      añadir un icono de Lucide a cada tarjeta.

## Servidor MCP (AI agents)

- [ ] **Comprobar clases:** valorar una herramienta que revise un `className`
      y avise de clases que no existen en el sistema (`bg-red-500`, `p-7`),
      como el ESLint del sistema de WordPress.

## Foundations

- [ ] **Páginas de Foundations:** revisarlas todas, una por una.
      - [x] Colors
      - [x] Charts color
      - [x] Typography
      - [x] Spacing
      - [x] Sizing
      - [x] Breakpoints
      - [x] Border
      - [x] Radius
      - [x] Shadows
      - [x] Motion
      - [x] Opacity
      - [x] Iconography
      - [ ] Accessibility
- [ ] **Introducciones:** describir mejor de qué trata cada página, en su cabecera. Van todas las de introducción (Welcome,
      Getting started, Catalog, AI agents, Contributing y Changelog) y todas las de Foundations. Welcome, Catalog y Radius
      no tienen ninguna.

## Arquitectura de la documentación

- [ ] **Documentación interna (`docs/`):** faltan las páginas de componentes (nombres, props y cómo se crean) y de publicar
      (qué archivos se generan y cómo sale una versión). Hoy están en `.claude/agents/componentes.md` y en el skill `release`.
- [ ] **Parche de Storybook al actualizarlo:** `patches/storybook+11.0.7.patch`
      cambia el alto de las filas del sidebar de 28 a 32 px. Al subir de versión
      Storybook, rehacer el parche (`npx patch-package storybook`) o quitarlo si
      Storybook ya permite elegir el alto.
- [ ] **Estado en la cabecera de los componentes:** ya existen los primeros;
      añadir a `PageHeader` (en `src/docs/PageFrame.tsx`) el estado del componente.
- [ ] **Colors › Usage and examples:** cuando haya componentes, añadir al final
      de Foundations/Colors ejemplos reales (p. ej. un menú y una card) que
      muestren qué clase de color lleva cada parte.

- [ ] **Typography › Usage, ejemplos:** cuando existan los componentes (diálogo,
      pestañas, aviso), añadir ejemplos hechos con ellos, con etiquetas que
      señalen el estilo de cada texto, y su explicación en prosa.
- [ ] **Banners en las páginas principales:** añadir un banner a cada página
      principal, como el de Welcome (`.page-banner`). Las imágenes miden
      1000 × 280 px y van en `.storybook/public/images/`.
- [ ] **Imagen del banner de Welcome:** hacer una imagen mejor para el banner
      actual, a 1000 × 280 px.

## Hotkeys

Decisiones por tomar sobre los atajos de Guides/Hotkeys.

- [ ] **Alcance:** si los atajos del registro valen con el menú abierto, con la
      fila seleccionada o enfocada, o en toda la pantalla.
- [ ] **Teclas de una sola letra (WCAG 2.1.4):** `Shift+A` y `Shift+R` son
      atajos de carácter. Decidir si se cambian por combinaciones con `Ctrl` o
      `Alt`, si se pueden desactivar, o si solo valen con el foco en la fila.
- [ ] **Formato:** confirmar la propuesta de la guía (texto con `+` y teclas en
      inglés, como `Shift+A`) y los equivalentes en Mac.
- [ ] **Tecla de "Ir al registro de seguridad" (`Shift+R`):** decidir si se
      muestra o se queda oculta, y por qué.
- [ ] **Conflicto potencial:** `Ctrl+Enter` (Exportar) suele usarse para enviar
      un formulario; confirmar que no choca con los de la misma pantalla.
