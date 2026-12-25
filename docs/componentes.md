# Componentes

Cómo se nombra, se construye y se documenta un componente de Humanist. Es para quien mantiene el sistema, y la única fuente de las
reglas de **nombres de componentes y props**. Las de **uso** (colores, medidas, texto, accesibilidad) están en las páginas de
Foundations; las de tokens, en [Tokens](tokens.md).

## La skill Handoff

Al crear o cambiar un componente con un agente de IA se usa la skill `design-handoff`, del plugin `design` de Anthropic
([repositorio](https://github.com/anthropics/knowledge-work-plugins/tree/main/design)). Ayuda a no dejar nada sin especificar: estados,
textos largos, casos extremos, teclado y movimiento. `CLAUDE.md` le dice al agente que la cargue sin que se lo pidan.

El repositorio ya la referencia en `.claude/settings.json`, pero cada persona la instala una vez en su equipo:

```bash
claude plugin marketplace add anthropics/knowledge-work-plugins
claude plugin install design@knowledge-work-plugins --scope project
```

En la app de escritorio también se instala desde **+ › Add plugins**.

Si dice algo distinto de esta página, vale esta página. En especial, no se copian valores ni listas de tokens.

## Qué leer antes

Lee en la rama en la que trabajas (`git branch --show-current`), nunca de memoria ni de la web publicada:

1. `src/stories/foundations/Accessibility.mdx`: siempre.
2. Las páginas de Foundations de lo que use el componente (Colors, Spacing, Typography, Radius, Shadows, Motion, Sizing…).
3. Si el componente muestra texto al usuario: `src/stories/guides/UXWriting.mdx`, `guides/Terminology.mdx` y `guides/RecurringCopy.mdx`.
4. Lo que aplique de `patterns/SkeletonLoading.mdx` (estados de carga) y `guides/Hotkeys.mdx` (atajos).
5. `PENDIENTES.md`, sección Componentes: puede haber decisiones ya tomadas sobre el componente. Si es nuevo, también su sección de `docs/componentes-por-construir.md`: al construirlo, sus reglas pasan a su página y la sección se borra.
6. `src/styles/theme.css` para confirmar que las clases que vas a usar existen.

## Reglas

### Estilos

- Solo clases de Tailwind que salen de `theme.css`. Nunca primitivos (`--palette-*`, `--scale-*`, `--alpha-*`) ni valores sueltos (`#fff`, `13px`).
- No crees tokens para el componente: lo propio de él se resuelve con la escala y los semantic tokens. Si falta un token, para y pide que lo proponga el agente `token-master`.
- Sin condiciones para el modo dark: las clases cambian solas.

### Foco y contraste

- **El anillo es un `outline`** por fuera del elemento, pegado a su borde y con su mismo radio: `focus-visible:outline-2` y
  `focus-visible:outline-focus`. No se dibuja con `ring` ni con sombras: no se ven en el contraste alto de Windows.
- **Los controles donde se escribe** lo muestran también al pulsarlos con el mouse: `focus:` en lugar de `focus-visible:`.
- **Nada tapa el foco:** ni barras fijas ni menús.
- **Al cerrar un `overlay`,** el foco vuelve al elemento que lo abrió. Si ya no existe, va al más cercano que tenga sentido.
- **En un modal,** el foco entra al abrirlo y no sale hasta cerrarlo. Lo que queda detrás no se puede usar ni leer.
- **Recibir el foco no cambia nada más:** no abre un modal, no envía ni lleva a otra página (WCAG 3.2.1).
- **Contraste alto de Windows:** ese modo quita los fondos y las sombras. Lo que se reconoce solo por su fondo lleva
  `forced-colors:border`.
- **El color nunca es la única señal:** un error lleva texto, un estado lleva etiqueta o patrón y un enlace va subrayado.

### Iconos

- Se importan de `lucide-react`, también en las stories. Nunca se copia el SVG. Las reglas de uso están en `foundations/Iconography.mdx`.
- **Propios del componente** (la flecha de un Select): el componente los importa. No se exponen como prop.
- **Los que elige quien lo usa:** una prop `ReactNode`, como `iconLeft` en `Button`. El componente pone el tamaño y hereda el color.
- El trazo sale de `src/styles/icons.css`: el componente no lo cambia.

### Nombres de componentes

PascalCase, sin espacios, barras ni prefijos.

| Tipo | Ejemplo | Se exporta |
|---|---|---|
| Componente | `Button`, `IconButton` | Sí |
| Familia relacionada | `CardFeedback`, `CardPatient` | Sí |
| Pieza para un slot | `PaginationItem`, `RadioButtonItem`, `SegmentedButtonItem` | Sí |
| Pieza interna (sub-componente) | `TableCell`, `FilterField` | No |

- **Familias y piezas:** el nombre empieza por el componente base (`Card` → `CardFeedback`), así quedan juntas al ordenar alfabéticamente.
- **Siglas:** solo la primera letra en mayúscula: `CardKpiStatus`, no `CardKPIStatus`.
- **Sin tipo en el nombre:** si es un componente, un pattern o un template lo indica la documentación. No se usan `CMP/`, `UDL/`, etc.
- **Nombres únicos:** nada de nombres genéricos (`Row`, `Field`) sin contexto.

### Props

Cada prop describe **una sola cosa** y se llama igual en todos los componentes.

| Prop | Para qué | Valores |
|---|---|---|
| `type` | Familia de botones: jerarquía visual | `primary`, `secondary`, `tertiary`, `quaternary`, `destructive` |
| `htmlType` | Familia de botones: el `type` de HTML | `button`, `submit`, `reset` |
| `type` | `Heading`: estilo del título | `h1`, `h2`, `h3` |
| `type` | Resto de componentes: tipo de contenido o forma | `text`, `number`, `badge`, `initials`… |
| `size` | Tamaño | `sm`, `md`, `lg` |
| `size` | `Text`: tamaño del texto, con los nombres de la escala | `xs`, `sm`, `base` |
| `size` | `TextMono`: tamaño del texto | `sm`, `base` |
| `weight` | Peso del texto | Los que Typography permite para cada `size` |
| `foreground` | Color del texto | Los `foreground` de `src/components/internal/foreground.ts` e `inherit` |
| `maxLines` | Líneas antes de cortar con «…» | `1`, `2`… |
| `foreground` | `Link`: color del enlace | `link`, `inherit` |
| `as` | Etiqueta HTML. No cambia el aspecto | `span`, `p`, `h2`… |
| `as` | `Link`: la etiqueta, o el componente de enlace del router de la app | `a`, un componente |
| `external` | `Link`: abre otra pestaña | `true`, `false` |
| `state` | **Solo interacción** | `default`, `hover`, `focus`, `pressed`, `disabled` |
| `selected` | Si está seleccionado | `true`, `false` |
| `filled` | Si tiene contenido | `true`, `false` |
| `validation` | Resultado de validación | `none`, `error` (y `warning`, `success` si existen) |
| `open` | Abierto o cerrado | `true`, `false` |
| `color` | Color de acento | `gray`, `blue`, `green`, `purple`, `yellow`, `orange`, `red` |
| `columns` | Número de columnas | `1`, `2`… |
| `content` | Contenido predefinido | `patient`, `custom`… |

Si un estado combina dos cosas, se separa en dos props: `state=selected-hover` → `selected=true, state=hover`; `state=empty-error` → `state=default, filled=false, validation=error`.

- Nombres en camelCase: `contentWidth`, `waitTime`, `lastAttention`.
- Valores en minúscula con guiones: `skeleton-loading`, `no-results`.
- Sí/no siempre `true` / `false` (no `on` / `off`).
- Las booleanas que muestran u ocultan algo empiezan por `show`: `showIcon`, `showNote`.
- Los slots se nombran en plural según lo que contienen: `items`, `steps`, `pages`, `options`.
- Los iconos intercambiables se exponen como una prop de intercambio, normalmente junto a un booleano `show…`.

### Documentación del componente

Cada componente tiene su story en Storybook. Sigue el idioma de la documentación de `CLAUDE.md`. La documentación es para personas y para agentes: frases completas, sin depender de imágenes.

El componente sale solo en la página Catalog, en el paquete y en el servidor MCP si cumple esto:

- **Export:** está en `src/components/index.ts`, con sus tipos.
- **Título** de las stories `Components/<Nombre>` en el `meta`, sueltos y en orden alfabético. La única carpeta es la de los gráficos: `Components/Charts/<Nombre>`.
- **Component o pattern:** una pieza suelta va en Components. Cómo se combinan varias para resolver algo va en Patterns, en `src/stories/patterns/`. Ej.: el UI Shell es un pattern; su cabecera y su barra lateral, si se importan sueltas, son componentes.
- **Página Docs** (`tags: ["autodocs"]` o una página `.mdx` con `<Meta of={…}>`): la tarjeta enlaza a ella.
- **Props:** cada una en `argTypes`, con `description` y, en `table`, su `type` y su `defaultValue`. Es la tabla que ven Storybook y los agentes de IA.
- **Ejemplos:** una story por variante, solo con componentes exportados. Las que usan estado de React solo se ven en Storybook.
- **Descripción** de una frase en `parameters.docs.description.component`: para qué sirve, no cómo se ve. Es el texto que se busca.
- **Secciones de la página,** en este orden: Props, Usage, Variants, States, Content y Do's and don'ts. Se omite la que no aplique.
  - **States:** qué pasa en cada uno (hover, pressed, focus, disabled, carga, error, vacío). Si falta uno que alguien esperaría, se dice.
  - **Content:** qué pasa con un texto largo, si falta el dato y si cambia en móvil.
  - Se explica el motivo de cada regla. Lo que no está decidido se escribe «Por definir»; no se inventa.
- **Footer:** la página `.mdx` termina con `PageFooter` y se añade a `COMPONENT_PAGES` en `src/docs/pages.ts`.
- **Accesibilidad:** sus reglas no van en su página, sino en `src/stories/foundations/Accessibility.mdx`, dentro del tema que toque.
- **Vista previa:** la story `Catalog` si existe; si no, la primera. Debe caber en una tarjeta pequeña y verse sin interactuar.

## Ciclo de vida

**Propuesta, por aprobar.** El estado dice cuánto puede confiar una app en un componente:

| Estado | Qué significa | Para llegar a él |
|---|---|---|
| `beta` | Se puede usar, pero sus props o su aspecto aún pueden cambiar | Propuesta aprobada, tests, stories y página completa |
| `stable` | Un cambio que rompe se avisa y sube la versión como explica [Publicar](publicar.md) | Usado en una pantalla real, sin nada «Por definir», y revisado con teclado y lector de pantalla, en light y en dark |
| `deprecated` | No se usa en pantallas nuevas. Sigue funcionando y su página dice qué usar en su lugar | Existe un sustituto y el Changelog explica cómo cambiarlo |

Un componente `deprecated` se retira en una versión que rompe, cuando ninguna app de [Adopción](adopcion.md) lo usa.

## Paso 1 · Propuesta

Primero se propone, sin modificar ningún archivo:

- **Qué se pide** y si ya existe un componente que sirva.
- **El componente:** nombre, props con sus valores, estados, y las clases que usará cada parte.
- **Accesibilidad:** rol, nombre accesible, teclado y foco.
- **Archivos que se crearán o tocarán.**
- **Tokens que faltan,** si los hay, para que los proponga el agente `token-master`.

## Paso 2 · Aplicación

Solo con la propuesta aprobada.

Crea o cambia el componente, sus stories y sus tests. Si cambia una regla de esta página, se actualiza aquí.

Anota el cambio en `CHANGELOG.md`, bajo `## Sin publicar`. El número de versión lo pone `/release`.

Después, la lista «Antes del pull request» de [Contributing](../src/stories/Contributing.mdx).

## Paso 3 · Revisión

Los tests ya comprueban primitivos, escala, contraste y las clases de los ejemplos. Queda por mirar lo que un test no ve:

- Si la clase elegida es la adecuada para su función, no solo si existe.
- Si los textos siguen UX writing, Terminology y Recurring copy.
- Si la documentación copia una regla de otra página en vez de enlazarla.
- Si se cumple la accesibilidad (foco, nombres accesibles, estados), en light y en dark.
