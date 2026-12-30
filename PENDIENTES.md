# Pendientes · Humanist

Solo lo que falta por hacer o decidir. Al completar algo, bórralo y anota el
cambio en el mensaje del commit: el historial queda en git.

---

## Por decidir

- [ ] **Patrones de estados:** solo existe Skeleton loading. Faltan vacío, error al cargar, sin permiso, al guardar y éxito. Hasta definirlos, las skills paran en
      cada pantalla que los necesite y piden reportarlos.
- [ ] **Skills de frontend:** el equipo de frontend tiene que revisarlas y mejorarlas para su forma de trabajar: `humanist-build-screen`,
      `humanist-paper-to-code` y `humanist-review-code`. Incluye decidir cómo manejan la conexión con backend. Hasta entonces, no la hacen: la pantalla recibe
      los datos y las acciones por props.
- [ ] **Terminology, fuera de Storybook:** la manejan los analistas de negocio. Hay que quitar la página y hacer que la skill `humanist`
      consulte la terminología de cada módulo en un repositorio aparte. Hasta entonces, la página y la skill siguen como están.
      - Falta saber cuál es el repositorio, cómo lo lee la skill y qué hace si no tiene acceso o falta el módulo.
      - Al quitarla, actualizar lo que la nombra: la skill, UX writing, Copy, `docs/componentes.md`, `docs/gobierno.md` y la
        tarjeta Guides de Welcome.

- [ ] **Badge, color de cada estado:** de Registro están definidos Activo e Inactivo. Falta «Por vencer», que tampoco está en Terminology, y los demás contextos de Guides/Terminology: flujo de trabajo, cita, actividad
      o brecha, meta, nota clínica y resultado de una acción. Van en la tabla de su página.
- [ ] **Estado de carga de una acción** (guardar, enviar): el botón se deshabilita y la carga se muestra en la pantalla. Falta diseñar cómo es y dónde va.
- [ ] **InputField, elegir de una lista larga:** al construir Select, enlazarlo donde está «por definir»: InputField, RadioButtonGroup y
      SegmentedButton.
- [ ] **Divider, `md` y `lg`:** cuándo se usa cada uno. En su página están «por definir».
- [ ] **Casilla parcial dentro de un CheckboxGroup:** en la página de Checkbox está «por definir». Por ahora va fuera.
- [ ] **CheckboxGroup, máximo de opciones:** decidirlo al construir Select. En su página está «por definir».
- [ ] **Tabs, máximo de pestañas:** decidirlo con una pantalla real. En su página está «por definir».
- [ ] **Periodo del dashboard** (Semestral, Anual, Bienal, Trienal, Cuatrienal): si son pestañas o un filtro. Se decide al llegar a esa pantalla.
- [ ] **Pantallas de referencia para la IA:** decirle a los agentes dónde ver pantallas ya construidas con Humanist, para que sigan su composición. Falta
      elegir cuáles (por ejemplo, un formulario y un detalle) y dónde se enlazan: una página de la documentación, las skills o las dos.
- [ ] **Avatar con foto:** falta saber de dónde salen las fotos y si se pueden mostrar las de pacientes. Se añadiría con `src`.

## Por probar

- [ ] **Skills de diseño y frontend:** probarlas con encargos reales: un flujo desde Eywa, una pantalla en Paper, pasarla a código en una rama y
      revisarla.

## Componentes por construir

- [ ] **Skeleton:** `Skeleton`, `SkeletonText`, `SkeletonGroup` y `useSkeleton`, según Patterns/Skeleton loading (especificación y tests).
- [ ] **UI Shell:** su página va en Patterns y explica cómo se montan juntas la cabecera, la barra lateral y el área principal.
- [ ] **Select y DateInput:** faltan de los campos de formulario. Select espera a Search; DateInput, al calendario. Los dos
      usan la base común de `src/components/internal/FormField.tsx`, y la lista de Select, el aspecto y la posición de `ContextualMenu`
      (`internal/menu.ts` y `internal/useFloating.ts`).
- [ ] **Requisitos de una contraseña** ("Debe contener al menos 8 caracteres"), con su estado cumplido o no: al diseñar la pantalla que
      los usa.
- [ ] **Chart:** implementar los patrones de la escala `chart-scale-1…6`. Los gráficos van en `Components/Charts/`: al crear el
      primero, admitir esa carpeta en `src/docs/pages.ts` y enlazar sus páginas desde Foundations/Colors, sección Charts.
- [ ] **Estado `loading`** en Card, List, Table y Chart: se compone con las piezas del Skeleton sobre el layout del propio componente.
      Sin `CardSkeleton` ni similares.

## Antes de pasar a `stable`

- [ ] **Lector de pantalla:** probar Avatar, Checkbox, CheckboxGroup, RadioButtonGroup, SegmentedButton, Switch y Tabs. En CheckboxGroup, que se entienda que
      «Ninguna» desmarca las demás.

## Al construir cada componente

- [ ] **Medidas,** en la página de cada uno: columna lateral `w-72` (`w-80` si el contenido no cabe), popover `w-80`, sheet
      `w-88`, toast `w-112`, modal `w-128`, y alto máximo `max-h-208` en todos los overlays.
- [ ] **Composición:** qué padding lleva una card y qué separación hay entre campos y entre secciones. Se define al construir los componentes que lo
      necesiten. Lo que ninguno resuelva se decide aparte y va en Foundations/Spacing, que hoy solo dice «entre bloques».
- [ ] **Entrada de sidebar y sheet:** se desplazan en horizontal todo su ancho, sin fundido. Entran con `duration-300` y `ease-out`, y
      salen igual pero con `ease-in`.
- [ ] **Estilos de texto:** aplicar `paragraphSpacing` y `listSpacing`, que Tailwind no admite en `text-*`, en quien agrupa párrafos y
      listas.
- [ ] **Descripciones de tokens** en sus JSON. Al completarlas, quitar la excepción de `src/tokens/json.test.ts`.
      - `radius`: todos. Los usos están en Foundations/Border/Radius.
      - `duration`: 100, 200 y 400 se deciden cuando un componente los use.
- [ ] **Ejemplos con componentes reales** en Foundations: en Colors, un menú y una card que muestren qué clase lleva cada parte; en
      Typography, diálogo, pestañas y aviso, con el estilo de cada texto señalado.
- [ ] **Ejemplos de Accessibility:** estas reglas no tienen ejemplo. Se añade con el componente real, con un bien y un mal en cada una:
      - Al construir Table: los resultados de una búsqueda se anuncian. Ej.: "3 resultados".
      - Al construir Toast: lo importante se puede deshacer. Ej.: "Cita cancelada" con "Deshacer".
- [ ] **Documentación hecha con Humanist:** cambiar las piezas propias de `src/docs` (`Callout`, tablas, escalas…) por el componente
      equivalente. También `SectionCard`, en las tarjetas de Welcome.
