# Pendientes · Humanist

Solo lo que falta por hacer o decidir. Al completar algo, bórralo y anota el
cambio en el mensaje del commit: el historial queda en git.

---

## Por decidir

- [ ] **Button, `secondary` y `quaternary`:** cuándo se usa cada uno. En su página están como «Por definir».
- [ ] **Terminology, fuera de Storybook:** la manejan los analistas de negocio. Hay que quitar la página y hacer que la skill `humanist`
      consulte la terminología de cada módulo en un repositorio aparte. Hasta entonces, la página y la skill siguen como están.
      - Falta saber cuál es el repositorio, cómo lo lee la skill y qué hace si no tiene acceso o falta el módulo.
      - Al quitarla, actualizar lo que la nombra: la skill, UX writing, Recurring copy, `docs/componentes.md`, `docs/gobierno.md` y la
        tarjeta Guides de Welcome.

## Componentes por construir

- [ ] **Tooltip, antes de tablas y cards:** usarlo en `Text` y `Heading` para mostrar el texto cortado. Sustituye al `title` nativo, que
      no llega a teclado ni a pantallas táctiles.
- [ ] **Skeleton:** `Skeleton`, `SkeletonText`, `SkeletonGroup` y `useSkeleton`, según Patterns/Skeleton loading (especificación y tests).
- [ ] **UI Shell:** su página va en Patterns y explica cómo se montan juntas la cabecera, la barra lateral y el área principal.
- [ ] **Inputs, primero el contraste de sus bordes:** recordárselo a Esteban al empezar. WCAG pide 3:1 en el borde de un campo o un
      checkbox (1.4.11). Medido sobre `surface`: en light, `border-default` da 1,5 y `border-strong` 2,0; en dark, 2,3 y 3,3. Decidir si
      se oscurece uno de los dos o se crea un token. Después, medirlo en `src/tokens/contrast-pairs.ts` y corregir la tabla de Contrast
      en Accessibility.
- [ ] **Chart:** implementar los patrones de la escala `chart-scale-1…6`. Los gráficos van en `Components/Charts/`: al crear el
      primero, admitir esa carpeta en `src/docs/pages.ts` y enlazar sus páginas desde Foundations/Colors, sección Charts.
- [ ] **AvatarGroup:** superponer los avatares del slot `avatars` con −12 px (`-space-x-3`), la única excepción a la escala de
      espaciado, y explicarla en su página.
- [ ] **Estado `loading`** en Card, List, Table y Chart: se compone con las piezas del Skeleton sobre el layout del propio componente.
      Sin `CardSkeleton` ni similares.

## Al construir cada componente

- [ ] **Medidas,** en la página de cada uno: columna lateral `w-72` (`w-80` si el contenido no cabe), popover y menú `w-80`, sheet
      `w-88`, toast `w-112`, modal `w-128`, y alto máximo `max-h-208` en todos los overlays.
- [ ] **Entrada de sidebar y sheet:** se desplazan en horizontal todo su ancho, sin fundido. Entran con `duration-300` y `ease-out`, y
      salen igual pero con `ease-in`.
- [ ] **Estilos de texto:** aplicar `paragraphSpacing` y `listSpacing`, que Tailwind no admite en `text-*`, en quien agrupa párrafos y
      listas.
- [ ] **Descripciones de tokens** en sus JSON. Al completarlas, quitar la excepción de `src/tokens/json.test.ts`.
      - `radius`: todos. Faltan por decidir los usos de `lg` y `xl`; los demás están en Foundations/Radius.
      - `shadow`: `xs`, segmento seleccionado de `SegmentedButton`; `sm`, dropdown, menú y popover; `md`, toast; `md-left`, sheet a la
        derecha; `lg`, modal y diálogo.
      - `duration`: faltan por decidir los usos de 100, 200 y 400.
- [ ] **Ejemplos con componentes reales** en Foundations: en Colors, un menú y una card que muestren qué clase lleva cada parte; en
      Typography, diálogo, pestañas y aviso, con el estilo de cada texto señalado.
- [ ] **Documentación hecha con Humanist:** cambiar las piezas propias de `src/docs` (`Callout`, tablas, escalas…) por el componente
      equivalente. También `SectionCard`, en las tarjetas de Welcome, con un icono de Lucide en cada una.
