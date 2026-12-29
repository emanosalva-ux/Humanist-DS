# Componentes

Cómo se nombra, se construye y se documenta un componente de Humanist. Es para quien mantiene el sistema, y la única fuente de las
reglas de **nombres de componentes y props**. Las de **uso** (colores, medidas, texto, accesibilidad) están en las páginas de
Foundations; las de tokens, en [Tokens](tokens.md).

## La skill Handoff

Al crear o cambiar un componente con un agente de IA se usa la skill `design-handoff`, del plugin `design` de Anthropic
([repositorio](https://github.com/anthropics/knowledge-work-plugins/tree/main/design)). Ayuda a no dejar nada sin especificar: estados,
textos largos, casos extremos, teclado y movimiento. `CLAUDE.md` le dice al agente que la cargue sin que se lo pidan.

Se usa dos veces, con la misma estructura: primero es la [propuesta](#paso-1--propuesta) que se aprueba, y después, la
[página del componente](#secciones-de-la-página).

El repositorio ya la referencia en `.claude/settings.json`, pero cada persona la instala una vez en su equipo:

```bash
claude plugin marketplace add anthropics/knowledge-work-plugins
claude plugin install design@knowledge-work-plugins --scope project
```

En la app de escritorio también se instala desde **+ › Add plugins**.

Si dice algo distinto de esta página, vale esta página. En especial, no se copian valores ni listas de tokens.

## Component Gallery

Antes de escribir o cambiar la descripción de un componente se consulta [Component Gallery](https://component.gallery/components/), que
reúne cómo lo resuelven otros sistemas de diseño. Cada componente tiene su página: `component.gallery/components/tooltip/`.

1. **Busca el componente** por su nombre o por los que recibe en otros sistemas: `ContextualMenu` está como «Dropdown menu».
2. **Lee su descripción, sus otros nombres y los componentes relacionados.** Ayudan a decir para qué sirve y con cuál se confunde.
3. **Abre dos o tres ejemplos** con la etiqueta «Usage guidelines»: la web no trae las reglas de uso, solo enlaza a las de cada sistema.
4. **Mejora con eso** la descripción, la cabecera, Usage, Do's and don'ts y Related components.

- **Es una referencia, no una fuente de reglas:** si dice algo distinto de Humanist, vale Humanist. Una regla nueva se propone; no se añade
  sin aprobación.
- **No se copia ni se traduce el texto.** Se escribe con palabras propias, según el idioma de la documentación de `CLAUDE.md`.
- **No cambia los nombres** de componentes ni de props.
- Si el componente no está o la web no carga, se dice en la propuesta y se sigue sin ella.

## Qué leer antes

Lee en la rama en la que trabajas (`git branch --show-current`), nunca de memoria ni de la web publicada:

1. `src/stories/foundations/Accessibility.mdx`: siempre.
2. Las páginas de Foundations de lo que use el componente (Colors, Typography, Spacing, Sizing, Radius, Shadows, Motion…).
3. Si el componente muestra texto al usuario: `src/stories/guides/UXWriting.mdx`, `guides/Terminology.mdx` y `foundations/Copy.mdx`.
4. Lo que aplique de `patterns/SkeletonLoading.mdx` (estados de carga) y `guides/Hotkeys.mdx` (atajos).
5. `PENDIENTES.md`, sección Componentes: puede haber decisiones ya tomadas sobre el componente. Si es nuevo, también su sección de `docs/componentes-por-construir.md`: al construirlo, sus reglas pasan a su página y la sección se borra.
6. `src/styles/theme.css` para confirmar que las clases que vas a usar existen.

## Atomic design

El sistema se construye por piezas, de la más pequeña a la más grande. Cada una se hace con las anteriores, como en el diseño.

| Nivel | Qué es | Ejemplos |
|---|---|---|
| Token | Un color, una medida o un estilo de texto | `bg-surface` |
| Atom | La pieza más pequeña que sirve por sí sola | `Icon`, `Text`, `Button`, `Avatar`, `Divider` |
| Molecule | Unas pocas piezas con una sola función | `AvatarGroup`, `InputField`, `RadioButtonGroup` |
| Organism | Una sección completa de la pantalla | Una tabla, un modal, una barra lateral |
| Template | Cómo se colocan los organisms. Va en Patterns | El UI Shell |

- **Si una pieza ya existe, se importa.** No se vuelve a dibujar ni se copian sus clases: al cambiar la pieza, cambia en todos los sitios.
- **Si no encaja, se amplía la pieza** o se saca lo común a `src/components/internal/`. Lo segundo vale cuando el HTML o la accesibilidad
  tienen que ser distintos, como en `Button` e `IconButton`. Se explica en la propuesta.
- **Se construye de abajo arriba.** Un componente espera a que estén las piezas que contiene. El orden sale del diseño: qué componentes
  lleva dentro cada uno.
- **Una pieza no conoce a quien la usa:** `Button` no importa nada de un modal. La excepción es la opción que lee el valor de su grupo, como
  `RadioButtonItem`.
- **No hace falta un componente por cada pieza del diseño.** Dos se pueden unir en uno si nunca se usan por separado. Se dice en la propuesta.
- **El nivel solo sirve para ordenar el trabajo.** No va en el nombre, en las carpetas ni en Storybook, que agrupa por función.

## Reglas

### Estilos

- Solo clases de Tailwind que salen de `theme.css`. Nunca primitivos (`--palette-*`, `--scale-*`, `--alpha-*`) ni valores sueltos (`#fff`, `13px`).
- No crees tokens para el componente: lo propio de él se resuelve con la escala y los semantic tokens. Si falta un token, para y pide que lo proponga el agente `token-master`.
- Sin condiciones para el modo dark: las clases cambian solas.

### Foco y contraste

- **El anillo es un `outline`** por fuera del elemento, pegado a su borde y con su mismo radio: `focus-visible:outline-2` y
  `focus-visible:outline-focus`. No se dibuja con `ring` ni con sombras: no se ven en el contraste alto de Windows.
- **Si el elemento tiene borde, el anillo ocupa su sitio:** `-outline-offset-1` lo mete 1 px hacia dentro, y con el foco el borde pasa a
  `border-transparent`, porque el anillo deja ver lo que tiene debajo. Donde no hay borde no se pone, para que se vea entero por fuera.
- **Excepción, sobre el fondo de marca:** en un `Checkbox` o un `Switch` marcados, el anillo va por fuera y el borde se conserva. Encima de ese
  fondo el anillo no se vería.
- **Los controles donde se escribe** lo muestran también al pulsarlos con el mouse: `focus:` en lugar de `focus-visible:`.
- **Nada tapa el foco:** ni barras fijas ni menús.
- **Al cerrar un `overlay`,** el foco vuelve al elemento que lo abrió. Si ya no existe, va al más cercano que tenga sentido.
- **En un modal,** el foco entra al abrirlo y no sale hasta cerrarlo. Lo que queda detrás no se puede usar ni leer.
- **Recibir el foco no cambia nada más:** no abre un modal, no envía ni lleva a otra página (WCAG 3.2.1).
- **Contraste alto de Windows:** ese modo quita los fondos y las sombras. Lo que se reconoce solo por su fondo lleva
  `forced-colors:border`.
- **El color nunca es la única señal:** un error lleva texto, un estado lleva etiqueta o patrón y un enlace va subrayado.

### Iconos

- Se importan de `lucide-react`, también en las stories. Nunca se copia el SVG. Las reglas de uso están en `src/components/Icon/Icon.mdx`.
- **Propios del componente** (la flecha de un Select): el componente los importa. No se exponen como prop.
- **Los que elige quien lo usa:** una prop `ReactNode`, como `iconLeft` en `Button`. El componente pone el tamaño y hereda el color.
- **Dentro de un componente van siempre en `Icon`,** que les da el tamaño y los oculta a los lectores de pantalla. Solo se libra la marca de
  `Checkbox`, de 12 px. Un test avisa si un icono de Lucide lleva
  su propio tamaño.
- El trazo sale de `src/styles/icons.css`: el componente no lo cambia.

### Textos

- **Los textos que se repiten salen de `src/copy/index.ts`.** Un componente que trae un texto propio («Anterior» en una paginación) lo toma
  de `copy` como valor por defecto de una prop, para que la app pueda cambiarlo.
- **Añadir o cambiar un texto requiere aprobación.** Se nombra por su función (`action.save`), no por sus palabras, y se cambia a la vez
  en `src/copy/index.ts` y en Foundations/Copy: un test avisa si no coinciden. Después, `npm run build:components`.
- **Los textos se renombran, no se eliminan,** igual que los tokens: las apps los importan por su nombre.
- **Solo entra un texto que ya se repite,** sin variables ni terminología clínica.

### Nombres de componentes

PascalCase, sin espacios, barras ni prefijos.

| Tipo | Ejemplo | Se exporta |
|---|---|---|
| Componente | `Button`, `IconButton` | Sí |
| Familia relacionada | `CardFeedback`, `CardPatient`, `AvatarGroup`, `CheckboxGroup` | Sí |
| Pieza para un slot | `ContextualMenuItem`, `PaginationItem`, `RadioButtonItem`, `SegmentedButtonItem`, `TabsItem`, `TabsPanel` | Sí |
| Pieza interna (sub-componente) | `TableCell`, `FilterField` | No |

- **Una pieza que solo funciona dentro de otro componente** (`ContextualMenuItem`) va en la carpeta y en la página de ese componente. No
  lleva página propia.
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
| `type` | `InputField`: el `type` de HTML | `text`, `email`, `tel`, `url`, `password` |
| `type` | `ContextualMenuItem`: si borra o no se puede deshacer | `option`, `destructive` |
| `type` | `Badge`: con fondo de color o con borde | `filled`, `outline` |
| `type` | `BadgeFilter`: qué se aplicó. Cambia el icono | `filter`, `sort` |
| `type` | `Tabs`: si cada pestaña cambia el contenido o abre su propia ruta | `panels`, `links` |
| `type` | Resto de componentes: tipo de contenido o forma | `text`, `number`, `badge`, `initials`… |
| `size` | Tamaño | `sm`, `md`, `lg` |
| `size` | `Text`: tamaño del texto, con los nombres de la escala | `xs`, `sm`, `base` |
| `size` | `TextMono`: tamaño del texto | `sm`, `base` |
| `size` | `Icon`: tamaño del icono: 16, 20 o 24 px | `sm`, `md`, `lg` |
| `size` | `Avatar`: 24, 32, 40 o 48 px | `xs`, `sm`, `md`, `lg` |
| `weight` | Peso del texto | Los que Typography permite para cada `size` |
| `foreground` | Color del texto | Los `foreground` de `src/components/internal/foreground.ts` e `inherit` |
| `maxLines` | Líneas antes de cortar con «…» | `1`, `2`… |
| `foreground` | `Link`: color del enlace | `link`, `inherit` |
| `as` | Etiqueta HTML. No cambia el aspecto | `span`, `p`, `h2`… |
| `as` | `Link`, `ContextualMenuItem` y `TabsItem` con enlaces: la etiqueta, o el componente de enlace del router de la app | `a`, un componente |
| `external` | `Link`: abre otra pestaña | `true`, `false` |
| `state` | **Solo interacción** | `default`, `hover`, `focus`, `pressed`, `disabled` |
| `selected` | Si está seleccionado, cuando lo decide la app: `TabsItem` con enlaces | `true`, `false` |
| `checked`, `defaultChecked` | `Checkbox` y `Switch`: si está marcado. Con `onChange`, como en HTML | `true`, `false` |
| `indeterminate` | `Checkbox`: selección parcial | `true`, `false` |
| `exclusive` | `Checkbox`: al marcarla se desmarcan las demás de su grupo | `true`, `false` |
| `value`, `defaultValue` | En un grupo, lo elegido: `CheckboxGroup`, `RadioButtonGroup`, `SegmentedButton`, `Tabs`. En cada opción, `value` es lo que la identifica | Texto, o una lista en `CheckboxGroup` |
| `onValueChange` | En un grupo: recibe el valor nuevo | Función |
| `filled` | Si tiene contenido | `true`, `false` |
| `validation` | Resultado de validación | `none`, `error` (y `warning`, `success` si existen) |
| `label` | Campos: la etiqueta, siempre visible. `Checkbox`, `RadioButtonItem` y `Switch`: el texto de la opción | Texto |
| `caption` | `Switch`: qué pasa al activarlo, debajo de la etiqueta | Texto |
| `required` | Campos: obligatorio | `true`, `false` |
| `readOnly` | Campos: se ve deshabilitado y no se puede enfocar, pero se envía | `true`, `false` |
| `helper` | Campos: el mensaje de error, debajo. Sin error no se ve | Texto |
| `info` | Campos: explica el campo, en un tooltip junto a la etiqueta | Texto |
| `showInfo` | Campos: muestra el icono de información | `true`, `false` |
| `trigger` | El botón que abre un elemento flotante | `Button`, `IconButton` |
| `placement` | `Tooltip`: de qué lado aparece | `top`, `bottom`, `left`, `right` |
| `text`, `title` | `Tooltip`: la explicación y su título | Texto |
| `align` | Elementos flotantes: con qué lado del botón se alinean | `start`, `end` |
| `firstName`, `lastName` | `Avatar`: los nombres y los apellidos | Texto |
| `personId` | `Avatar`: el identificador de la persona. De él sale el color | Texto o número |
| `showTooltip` | `Avatar`: muestra el nombre en un tooltip | `true`, `false` |
| `avatars` | `AvatarGroup`: las personas | Lista de datos |
| `items` | `Tabs`: las pestañas | `TabsItem` |
| `hotkey` | El atajo de una acción | `Shift+E`… |
| `onSelect` | `ContextualMenuItem`: qué hace al elegirla | Función |
| `iconLeft`, `iconRight` | Un icono antes o después del texto | Un icono de Lucide |
| `onRemove` | `BadgeFilter`: qué hace la × | Función |
| `removeLabel` | `BadgeFilter`: el nombre de la × | Texto |
| `unit` | `InputField`: la unidad de medida | `kg`, `cm`… |
| `layout` | `InputOtp`: cómo se agrupan los dígitos | `6`, `3-3`, `2-2-2` |
| `open` | Abierto o cerrado | `true`, `false` |
| `color` | Color de acento | `gray`, `blue`, `green`, `purple`, `yellow`, `orange`, `red` |
| `columns` | Número de columnas | `1`, `2`… |
| `content` | Contenido predefinido | `patient`, `custom`… |

- **Los campos de formulario** comparten `label`, `required`, `info`, `showInfo`, `helper` y `validation`, que salen de `src/components/internal/FormField.tsx`. No
  tienen `state` ni `filled`: el foco y el contenido los sabe el navegador, y para deshabilitar está `disabled`.

Si un estado combina dos cosas, se separa en dos props: `state=selected-hover` → `selected=true, state=hover`; `state=empty-error` → `state=default, filled=false, validation=error`.

- Nombres en camelCase: `contentWidth`, `waitTime`, `lastAttention`.
- Valores en minúscula con guiones: `skeleton-loading`, `no-results`.
- Sí/no siempre `true` / `false` (no `on` / `off`).
- Las booleanas que muestran u ocultan algo empiezan por `show`: `showIcon`, `showNote`.
- Los slots se nombran en plural según lo que contienen: `items`, `steps`, `pages`, `options`. Si el componente solo tiene una colección, va en
  `children`, como en `ContextualMenu`.
- El texto de una opción es `label` en los controles de formulario y `children` en lo que navega o cambia de vista (`TabsItem`, `SegmentedButtonItem`).
- En un grupo no hay `selected` en cada opción: lo dice el `value` del grupo, y así nunca hay dos elegidas.
- Los iconos intercambiables se exponen como una prop de intercambio, normalmente junto a un booleano `show…`.

### Documentación del componente

Cada componente tiene su story en Storybook. Sigue el idioma de la documentación de `CLAUDE.md`. La documentación es para personas y para agentes: frases completas, sin depender de imágenes.

El componente sale solo en la página Catalog, en el paquete y en el servidor MCP si cumple esto:

- **Export:** está en `src/components/index.ts`, con sus tipos.
- **Formato** de las stories: CSF 4. El `meta` se crea con `preview.meta({ … })`, importando `preview` de `.storybook/preview`; cada story, con
  `meta.story({ … })`, y una que parte de otra, con `Default.extend({ … })`. Sin `export default`.
- **Título** de las stories `Components/<Grupo>/<Nombre>` en el `meta`. El grupo sale de para qué sirve, no de cómo se ve: están en
  `src/stories/components/Introduction.mdx`. Grupos y componentes van en orden alfabético. Si no encaja en ninguno, se propone uno nuevo
  con un nombre que diga qué contiene; los gráficos irán en `Components/Charts`. En el código no hay carpetas por grupo.
- **Component o pattern:** una pieza suelta va en Components. Cómo se combinan varias para resolver algo va en Patterns, en `src/stories/patterns/`. Ej.: el UI Shell es un pattern; su cabecera y su barra lateral, si se importan sueltas, son componentes.
- **Página Docs** (`tags: ["autodocs"]` o una página `.mdx` con `<Meta of={…}>`): la tarjeta enlaza a ella.
- **Props:** cada una en `argTypes`, con `description` y, en `table`, su `type` y su `defaultValue`. Es la tabla que ven Storybook y los agentes de IA.
- **Ejemplos:** una story por variante, solo con componentes exportados. Las que usan estado de React solo se ven en Storybook.
- **Descripción** de una frase en `parameters.docs.description.component`: para qué sirve, no cómo se ve. Es el texto que se busca. Se contrasta con [Component Gallery](#component-gallery).
- **Secciones:** las de [Secciones de la página](#secciones-de-la-página), en ese orden y sin las que no apliquen. Un test lo comprueba.
- **Footer:** la página `.mdx` termina con `PageFooter` y se añade a `COMPONENT_PAGES` en `src/docs/pages.ts`.
- **Accesibilidad:** lo que vale para toda la app va en `src/stories/foundations/Accessibility.mdx`, dentro del tema que toque. Lo que es solo de
  un componente va en su página.
- **Vista previa:** la story `Catalog` si existe; si no, la primera. Debe caber en una tarjeta pequeña y verse sin interactuar.

### Secciones de la página

Es la estructura de la skill Handoff, con los ejemplos de Humanist. Van en este orden, y **la que no aplica se omite:** no se escribe una
sección para decir «No tiene» o «No cambia».

| Sección | Qué responde | En la skill |
|---|---|---|
| Cabecera | Para qué sirve y cuándo usar otro | Overview |
| Props | Qué se puede configurar | Components |
| Usage | Cuándo y cómo se usa | Overview |
| Variants | Qué versión va en cada caso | Components |
| Layout | Partes, orden, medidas y ancho | Layout |
| States and interactions | Qué pasa en cada estado: hover, pressed, focus, disabled, carga, error | States and Interactions |
| Responsive behavior | Qué cambia en móvil | Responsive Behavior |
| Edge cases | Texto largo, dato vacío, conexión lenta | Edge Cases |
| Motion | Qué se anima, cuánto dura y qué pasa con movimiento reducido | Animation / Motion |
| Accessibility | Nombre, teclado y lo que dice el lector de pantalla. Solo lo propio del componente | Accessibility Notes |
| Do's and don'ts | Ejemplos correctos y errores comunes | — |
| Related components | Con cuáles se combina o se confunde | — |

- **Design Tokens Used,** de la skill, se omite: las clases están en el código del componente.
- Se explica el motivo de cada regla. Lo que no está decidido se escribe «Por definir»; no se inventa.

## Ciclo de vida

El estado dice cuánto puede confiar una app en un componente:

| Estado | Qué significa | Para llegar a él |
|---|---|---|
| `beta` | Se puede usar, pero sus props o su aspecto aún pueden cambiar | Propuesta aprobada, tests, stories y página completa |
| `stable` | Un cambio que rompe se avisa y sube la versión como explica [Publicar](publicar.md) | Usado en una pantalla real, sin nada «Por definir», y revisado con teclado y lector de pantalla, en light y en dark |
| `deprecated` | No se usa en pantallas nuevas. Sigue funcionando y su página dice qué usar en su lugar | Existe un sustituto y el Changelog explica cómo cambiarlo |

Un componente `deprecated` se retira en una versión que rompe, cuando ninguna app de [Adopción](adopcion.md) lo usa.

## Paso 1 · Propuesta

La propuesta **es el Handoff spec** de la skill. Se presenta en el chat, sin modificar ningún archivo, y no se escribe código hasta que se
aprueba.

1. **Carga la skill** antes de proponer. Si hay un diseño, saca de él las medidas y los estados.
2. **Consulta [Component Gallery](#component-gallery)** y di en la propuesta qué aportó.
3. **Mira qué piezas necesita,** según [Atomic design](#atomic-design). Lista las que lleva dentro en el diseño y con qué componente de Humanist
   se hace cada una. Si le falta alguna que otros componentes también usarán, como un divisor, se propone primero esa. Si una
   regla de la documentación choca con el diseño, se dice en la propuesta.
4. **Escribe el spec** con el título `## Handoff spec: <Nombre>` y las [secciones de la página](#secciones-de-la-página), en ese orden, hasta
   Accessibility. En Props van sus valores y cuál es el de por defecto. Las que no aplican se nombran juntas en una línea, para poder
   revisarlo; en la página no salen.
5. **Termina con lo que hay que decidir:**
   - **Ya existe:** si un componente actual sirve, o basta con ampliarlo.
   - **Diferencias con el diseño,** y por qué.
   - **Tokens o textos que faltan.** Los tokens los propone el agente `token-master`.
   - **Archivos que se crearán o tocarán.**
   - **Por definir:** lo que nadie ha decidido, como pregunta.

**Si son varios componentes,** va un spec por cada uno; lo que comparten se escribe una vez. **Si es un cambio,** el spec lleva solo las secciones
que cambian, con el antes y el después. Si la persona ya pidió un cambio concreto, esa petición es la aprobación.

## Paso 2 · Aplicación

Solo con la propuesta aprobada.

El spec aprobado pasa a la página del componente: las mismas secciones, con lo que cambió al construirlo.

Crea o cambia el componente, sus stories y sus tests. Si cambia una regla de esta página, se actualiza aquí.

Anota el cambio en `CHANGELOG.md`, bajo `## Sin publicar`. El número de versión lo pone `/release`.

Después, la lista «Antes del pull request» de [Contributing](../src/stories/Contributing.mdx).

## Paso 3 · Revisión

Los tests ya comprueban primitivos, escala, contraste y las clases de los ejemplos. Queda por mirar lo que un test no ve:

- Si la clase elegida es la adecuada para su función, no solo si existe.
- Si usa las piezas que ya existen o ha vuelto a dibujar alguna.
- Si los textos siguen UX writing, Terminology y Copy.
- Si el resultado coincide con el spec aprobado, y si se avisó de lo que cambió.
- Si la documentación copia una regla de otra página en vez de enlazarla.
- Si se cumple la accesibilidad (foco, nombres accesibles, estados), en light y en dark.
