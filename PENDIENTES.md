# Pendientes · Humanist

Solo lo que falta por hacer o decidir. Al completar algo, bórralo y anota el
cambio en el mensaje del commit: el historial queda en git.

> Fuente de verdad de los tokens: los JSON de `tokens/`.

---

## Tokens en JSON

`theme.css` se genera desde los JSON de `tokens/` con `npm run build:tokens`.

- [ ] **Avisar a las apps** de lo que se sustituye al actualizar: la lista está en `CHANGELOG.md`. En especial, buscar los
      textos que heredan el peso de su contenedor: `text-base` y `text-sm` ahora traen peso normal.
- [ ] **Descripciones de `radius`:** escribirlas al construir los componentes. Hay cinco
      usos en Foundations/Radius; faltan los de `lg` y `xl`. Después, quitar la
      excepción de `src/tokens/json.test.ts`.
- [ ] **Descripciones de `shadow`:** escribir los usos y los ejemplos al construir los
      componentes. Los decididos: `xs`, segmento
      seleccionado de `SegmentedButton`; `sm`, dropdown, menú y popover; `md`, toast; `md-left`, sheet a la derecha; `lg`,
      modal y diálogo. Después, quitar la excepción
      de `src/tokens/json.test.ts`.
- [ ] **Descripciones de `duration`:** escribir los usos de 100, 200 y 400 al construir los componentes, y quitar la
      excepción de `src/tokens/json.test.ts`.
- [ ] **Estilos de texto:** al construir los componentes, aplicar lo que Tailwind no admite en `text-*`:
      `paragraphSpacing` y `listSpacing`, en quien agrupa párrafos y listas.
- [ ] **Columna lateral y overlays:** poner sus medidas en la página de cada componente cuando exista: columna lateral `w-72`
      (`w-80` si el contenido no cabe), popover y menú `w-80`, sheet `w-88`, toast `w-112`, modal `w-128`, y alto máximo
      `max-h-208` en todos los overlays.
- [ ] **Entrada de sidebar y sheet:** explicarla en la página de cada uno cuando exista. Se desplazan en horizontal todo su
      ancho, sin fundido: entran con `duration-300` y `ease-out`, y salen igual pero con `ease-in`.

## Componentes

- [ ] **Bordes de los campos, antes de construir los inputs:** recordárselo a Esteban al empezar. WCAG pide 3:1 en el borde de un campo o un
      checkbox (1.4.11). Medido sobre `surface`: en light, `border-default` da 1,5 y `border-strong` 2,0; en dark, 2,3 y 3,3. Decidir si
      se oscurece uno de los dos o se crea un token. Después, medirlo en `src/tokens/contrast-pairs.ts` y corregir la tabla de Contrast
      en Accessibility.
- [ ] **Probar los componentes con lector de pantalla**: NVDA en Windows o VoiceOver en Mac.
- [ ] **Chart:** implementar los patrones de la escala `chart-scale-1…6`. Los gráficos van en `Components/Charts/`: al crear el
      primero, admitir esa carpeta en `src/docs/pages.ts` y enlazar sus páginas desde Foundations/Colors, sección Charts.
- [ ] **Button, `secondary` y `quaternary`:** definir cuándo se usa cada uno. En su página están como «Por definir».
- [ ] **UI Shell:** su página va en Patterns y explica cómo se montan juntas la cabecera, la barra lateral y el área principal.
- [ ] **Skeleton:** construir `Skeleton`, `SkeletonText`, `SkeletonGroup` y
      `useSkeleton` según Patterns/Skeleton loading (especificación y tests).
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

## Foundations

- [ ] **Introducciones:** describir mejor de qué trata cada página, en su cabecera. Van todas las de introducción (Catalog,
      AI agents, Contributing y Changelog) y todas las de Foundations. Catalog, Radius y Opacity no tienen ninguna.

## Arquitectura de la documentación

- [ ] **Terminology, fuera de Storybook:** la página no es del sistema de diseño: la terminología la manejan los analistas de negocio.
      Quitarla de Storybook y hacer que la skill `humanist` consulte la terminología de cada módulo en un repositorio aparte.
      - Por definir: cuál es ese repositorio, cómo lo lee la skill y qué hace si no tiene acceso o falta el módulo.
      - Al quitarla, actualizar lo que la nombra: la skill, UX writing, Recurring copy, `docs/componentes.md` y la tarjeta Guides de
        Welcome. Hasta entonces, la página y la skill siguen como están.
- [ ] **Gobierno (`docs/gobierno.md`):** decidir en cuánto tiempo se responde una petición.
- [ ] **Adopción (`docs/adopcion.md`):** rellenar qué apps usan Humanist, con qué versión y quién es el contacto.
- [ ] **Parche de Storybook al actualizarlo:** `patches/storybook+11.0.7.patch`
      cambia el alto de las filas del sidebar de 28 a 32 px. Al subir de versión
      Storybook, rehacer el parche (`npx patch-package storybook`) o quitarlo si
      Storybook ya permite elegir el alto.
- [ ] **Estado en la cabecera de los componentes:** ya existen los primeros;
      añadir a `PageHeader` (en `src/docs/PageFrame.tsx`) el estado del componente. Antes, aprobar los estados propuestos en
      `docs/componentes.md` y asignar uno a cada componente.
- [ ] **Colors › Usage and examples:** cuando haya componentes, añadir al final
      de Foundations/Colors ejemplos reales (p. ej. un menú y una card) que
      muestren qué clase de color lleva cada parte.

- [ ] **Typography › Usage, ejemplos:** cuando existan los componentes (diálogo,
      pestañas, aviso), añadir ejemplos hechos con ellos, con etiquetas que
      señalen el estilo de cada texto, y su explicación en prosa.

## Hotkeys

- [ ] **Validar los atajos** de la tabla con producto y desarrollo: `Shift+A`, `Shift+E` y `Shift+R`.
