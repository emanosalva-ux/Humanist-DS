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
