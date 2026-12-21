# Pendientes · Humanist DS

Solo lo que falta por hacer o decidir. Al completar algo, bórralo y anota el
cambio en el mensaje del commit: el historial queda en git.

> Fuente de verdad de los tokens: `src/styles/theme.css`.

---

## Componentes

- [ ] **Chart:** implementar los patrones de las series `chart-primary-1…6`.
- [ ] **Skeleton:** construir `Skeleton`, `SkeletonText`, `SkeletonGroup` y
      `useSkeleton` según Guides/Skeleton loading (especificación y tests).
- [ ] **Sección Components en Storybook:** crearla con el primer componente
      (Overview, Usage, Props y Accessibility por componente).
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

- [ ] **Fase 2, componentes:** con el primer componente, añadir al servidor
      (`src/mcp`) herramientas para listar componentes y leer sus props,
      ejemplos y accesibilidad. Desde entonces, cada componente nuevo sale
      también en el MCP; anotarlo en el agente `componentes`.
- [ ] **Comprobar clases:** valorar una herramienta que revise un `className`
      y avise de clases que no existen en el sistema (`bg-red-500`, `p-7`),
      como el ESLint del sistema de WordPress.

## Arquitectura de la documentación

- [ ] **Parche de Storybook al actualizarlo:** `patches/storybook+11.0.7.patch`
      cambia el alto de las filas del sidebar de 28 a 32 px. Al subir de versión
      Storybook, rehacer el parche (`npx patch-package storybook`) o quitarlo si
      Storybook ya permite elegir el alto.
- [ ] **Estado en la cabecera de los componentes:** con el primer componente,
      añadir a `PageHeader` (en `src/docs/PageFrame.tsx`) el estado del componente.
- [ ] **Colors › Usage and examples:** cuando haya componentes, añadir al final
      de Foundations/Colors ejemplos reales (p. ej. un menú y una card) que
      muestren qué clase de color lleva cada parte.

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
