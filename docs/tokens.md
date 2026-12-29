# Tokens

Cómo están hechos los tokens de Humanist y cómo se cambian. Es para quien mantiene el sistema: qué clase usar en cada
sitio está en las páginas de Foundations de [Storybook](https://emanosalva-ux.github.io/Humanist-DS/).

Los tokens viven en los JSON de `tokens/`, y los valores reales son los de esos archivos: si un nombre difiere aquí, vale el
de los JSON. `src/styles/theme.css` se genera desde ellos con `npm run build:tokens` y nunca se edita.

- [Cómo se escribe un token](#cómo-se-escribe-un-token)
- [Tipos](#tipos)
- [Las tres capas](#las-tres-capas)
- [Primitivos](#primitivos)
- [Grupos de color](#grupos-de-color)
- [Sufijos y prefijos](#sufijos-y-prefijos)
- [Cómo se nombran](#cómo-se-nombran)
- [Lo que no se hace](#lo-que-no-se-hace)
- [Dónde se escribe cada token](#dónde-se-escribe-cada-token)
- [Cómo se añade un token](#cómo-se-añade-un-token)

## Cómo se escribe un token

Los JSON siguen el formato [DTCG 2025.10](https://www.designtokens.org/tr/2025.10/format/) (Design Tokens Community Group), un
estándar para que distintas herramientas lean los mismos tokens. Un token es un objeto con `$value`; su nombre es la ruta
hasta él.

```json
{
  "opacity": {
    "$type": "number",
    "disabled": {
      "$value": "{alpha.35}",
      "$description": "Solo elementos deshabilitados."
    }
  }
}
```

| Propiedad | Para qué |
|---|---|
| `$value` | El valor, o una **referencia** a otro token entre llaves: `{alpha.35}` |
| `$type` | El tipo. Se escribe una vez en el grupo y lo heredan sus tokens |
| `$description` | Cuándo se usa. La leen la documentación y el servidor MCP |
| `$extensions` | Datos propios de Humanist que el estándar no tiene |

En `$extensions` usamos:

| Dato | Para qué |
|---|---|
| `group` | En qué grupo sale el token en la documentación |
| `alpha` | La transparencia de un color: un paso de `alpha` |
| `textWrap` | Cómo se reparten las líneas de un estilo de texto. Lo aplican `Heading` (`text-balance`), y `Text` y `TextMono` (`text-pretty`) |
| `paragraphSpacing`, `listSpacing` | Separación de párrafos y listas de un estilo de texto. Todavía no se aplican |

## Tipos

El tipo dice qué forma tiene el valor. El estándar define 13: 7 básicos, con un solo valor, y 6 compuestos, que juntan varios.
Un test falla si un token usa otro.

### Básicos

| Tipo | Qué es | Cómo se escribe | En Humanist |
|---|---|---|---|
| `color` | Un color | `{ "colorSpace": "oklch", "components": [0.41, 0.09, 249], "hex": "#1f4e79" }` | La paleta, y los colores de `background`, `foreground`, `border`, `chart` y `effect` |
| `dimension` | Una medida: ancho, separación, radio o grosor. Solo en `px` o `rem` | `{ "value": 1, "unit": "rem" }` | `scale`, `spacing`, `sizing`, `container`, `breakpoint`, `radius`, `border-width`, y las medidas del texto |
| `fontFamily` | Una fuente, o una lista por orden de preferencia | `["Manrope", "sans-serif"]` | `family` y `font` |
| `fontWeight` | El grosor de la letra, de 1 a 1000 | `700` | `font-weight` |
| `duration` | Cuánto dura una animación, en `ms` o `s` | `{ "value": 150, "unit": "ms" }` | `duration` |
| `cubicBezier` | Cómo acelera una animación: los dos puntos de su curva | `[0, 0, 0.35, 1]` | `ease` |
| `number` | Un número sin unidad, también para proporciones | `0.35` | `alpha`, `opacity`, `z-index`, `radius.full` y `sizing.full` |

### Compuestos

Cada parte es un valor o una referencia a un token de su tipo.

| Tipo | Qué junta | En Humanist |
|---|---|---|
| `typography` | Fuente, tamaño, peso, espacio entre letras y alto de línea | `text`: los estilos de texto |
| `shadow` | Color, desplazamiento horizontal y vertical, difuminado y extensión. Puede ser una lista de sombras | `shadow`: los niveles de elevación |
| `border` | Color, grosor y estilo de línea | No se usa: el color y el grosor son tokens aparte, y se combinan con dos clases |
| `strokeStyle` | Estilo de línea: continua, de puntos o de guiones | No se usa |
| `transition` | Duración, espera y curva | No se usa: `duration` y `ease` son tokens aparte |
| `gradient` | Colores y su posición en el degradado | No se usa |

### Proporciones

El estándar no admite porcentajes en `dimension`. Una proporción se escribe como `number`, donde `1` es el 100 %, y al generar el
CSS se convierte en porcentaje. Así están `alpha`, `radius.full` y `sizing.full`.

## Las tres capas

De la más básica a la más concreta:

1. **Primitives** (`--palette-*`, `--scale-*`, `--alpha-*`): la paleta, las medidas y la opacidad. No generan clases y nunca se usan fuera de los JSON y del `theme.css` generado. Excepción: los pesos (`font-weight`) son primitivos y sí generan clase (`font-bold`).
2. **Semantic tokens** por modo (`--background-*`, `--foreground-*`, `--border-*`, `--chart-*`, `--effect-*`): los roles, con un valor para light y otro para dark, que apunta a un primitivo.
3. **Tema de Tailwind** (`@theme`): conecta cada rol con su clase (`bg-surface`, `text-default`, `border-default`…). No se escribe: lo genera `tools/style-dictionary/build.mjs`, que decide el nombre de Tailwind de cada grupo. Un grupo nuevo se añade ahí.

Los componentes solo usan la capa 3, a través de la clase. Cambiar un primitivo cambia todo lo que depende de él; cambiar un token semántico cambia solo ese rol.

Todo token semántico se consume por una clase, y un test lo exige:

- **Directa:** tiene su propia clase (`--background-surface` → `bg-surface`).
- **Indirecta:** es un ingrediente de otra variable de `@theme`, como `--effect-shadow-*` dentro de `shadow-*`.

En los JSON, la paleta se llama `color` (`{color.neutral.50}`); en el CSS, `--palette-*`.

## Primitivos

- **Paleta:** cada tono es `tono-paso` (`neutral-850`). Número más bajo = más claro. `neutral` añade 150, para la pista de un control apagado en light, y 850 y 1000, sobre todo para superficies del modo dark.
- **Escala:** medidas nombradas por su valor en px (`scale-16` = 16 px). Valor en rem, salvo 1 y 2 px, que son líneas finas y no crecen con la fuente. Pasos: 1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 36, 40, 44 y 48; de 56 a 1440 de 8 en 8; `scale-0` y `scale-full` (9999 px, hoy sin uso: `rounded-full` es `100%`). Hay un paso por cada medida que podría hacer falta, aunque no todos se usen.
- **Opacidad:** el primitivo dice cuánto se transparenta y se nombra con su porcentaje (`alpha-0` a `alpha-100`, en pasos de 5); el semántico dice para qué y se nombra con su función (`opacity-disabled`, `opacity-dimmed`). Los pasos alimentan también el velo (`bg-overlay`), el foco y las sombras. Solo los semánticos son para las apps: por eso los pasos no se llaman `opacity`, como las clases de Tailwind que no se usan (`opacity-50`).

## Grupos de color

Se repiten en `background`, `foreground` y `border`. Se elige por lo que comunica el color, no por su tono:

| Grupo | Para qué sirve |
|---|---|
| Raíz | Estructura neutra de la interfaz (primary, secondary, surface, default…) |
| `brand` | Color de marca: la acción principal y lo que se destaca con ella |
| Colores: `green`, `orange`, `gray`, `red`, `purple`, `blue`, `yellow` | Categoría o etiquetado, sin significado de estado (badges, tags, avatares) |
| Estados: `success`, `warning`, `error`, `info` | Estados del sistema |
| Interacción: `destructive`, `link`, `disabled` | Elementos interactivos: botones, links, controles, filas |
| `on-<fondo>` | Contenido sobre ese fondo de color: `foreground-on-green` va sobre `background-green` |

El nombre del grupo no va en el token: es `background-success`, no `background-estado-success`. En gráficos solo se usan los `chart-*`; no se reutilizan los de `background`, `foreground` ni `border`.

## Sufijos y prefijos

| Sufijo / prefijo | Significado | Ejemplo |
|---|---|---|
| *(sin sufijo)* | Versión fuerte del color, o la única si solo hay una | `background-green`, `background-destructive` |
| `-subtle` | Versión suave. Solo si el token también tiene una fuerte | `background-green-subtle` |
| `-strong` | Borde con más contraste. Nunca en estados de interacción | `border-strong` |
| `-hover`, `-pressed`, `-selected` | Estados de interacción | `background-brand-hover` |
| `on-<x>` | Contenido que va encima del fondo `<x>` | `foreground-on-green` |
| `-1`, `-2`… | Niveles jerárquicos dentro de un rol | `chart-scale-3` |

`primary` y `secondary` nombran niveles, no la marca (eso es `brand`). En `background` cada fondo lleva sus propios estados: lo que va sobre `background-primary` usa `background-primary-hover`, y lo que va sobre `background-secondary` o lo tiene de fondo (como los controles de 24 px o menos), `background-secondary-hover`, un paso más visible. Lo que tiene `background-surface` en reposo, como una card pulsable, usa `background-surface-hover`; no tiene `-pressed`.

## Cómo se nombran

- Formato: `propiedad-rol-variante`, como variable (`--background-brand-hover`) y como clase (`bg-brand-hover`). La clase usa el namespace de una sola propiedad (`bg-*`, `text-*`, `border-*`).
- Donde Tailwind tiene un nombre equivalente, se usa el de Tailwind. Tipografía, radios y sombras: `xs · sm · base · lg`. Interletrado: `tracking-wide`. Easing: `ease-out`, `ease-in`, `ease-in-out` y `ease-bounce`.
- **Espaciado, ancho y alto:** numeración de Tailwind (px ÷ 4: `p-4`, `gap-6`, `w-112`) con listas cerradas de pasos: de 4 a 96 px el espaciado y de 16 a 1440 px el ancho y el alto. Sin nombres por rol (`sidebar`, `overlay`). Añadir un paso es una decisión de diseño.
- **Sin component tokens:** lo propio de un componente (el ancho de Card, de Tooltip) se resuelve dentro de él con la escala y los semantic tokens.

## Lo que no se hace

- Usar un primitivo o un valor suelto (`#fff`, `13px`) fuera de los JSON.
- Crear un token para un solo componente.
- Crear, renombrar o eliminar un token sin aprobación. Los tokens se renombran, no se eliminan.

## Dónde se escribe cada token

Las rutas son dentro de `tokens/`, salvo las de `src/`.

| Tipo | Página de uso | Dónde se escribe |
|---|---|---|
| Color (`background`, `foreground`, `border`, `chart`, `effect`) | [Colors](../src/stories/foundations/Colors.mdx), [Accessibility](../src/stories/foundations/Accessibility.mdx) | `semantic/themes/light/` **y** `semantic/themes/dark/` · tono en `primitive/color` si falta · `src/tokens/contrast-pairs.ts` si es `foreground` o `effect.focus` |
| Sombra | [Shadows](../src/stories/foundations/Shadows.mdx) | `semantic/shadow` · su color en `effect`, en los dos temas |
| Espaciado | [Spacing](../src/stories/foundations/Spacing.mdx) | `semantic/spacing` |
| Ancho y alto | [Sizing](../src/stories/foundations/Sizing.mdx) | `semantic/sizing` |
| Ancho del contenido de la página | [Sizing](../src/stories/foundations/Sizing.mdx) | `semantic/container` |
| Breakpoint | [Breakpoints](../src/stories/foundations/Breakpoints.mdx) | `semantic/breakpoint`, con su valor en px: no usa la escala |
| Radio, grosor de borde | [Radius](../src/stories/foundations/Radius.mdx), [Width](../src/stories/foundations/Width.mdx) | `semantic/radius`, `semantic/border-width` |
| Texto | [Typography](../src/stories/foundations/Typography.mdx) | `semantic/typography` · familia y peso en `primitive/typography` |
| Opacidad | [Opacity](../src/stories/foundations/Opacity.mdx) | `semantic/opacity` |
| Capa | [Layers](../src/stories/foundations/Layers.mdx) | `semantic/z-index`, con su número: no usa la escala |
| Movimiento | [Motion](../src/stories/foundations/Motion.mdx) | `semantic/motion` |

## Cómo se añade un token

Antes de proponer, busca en los JSON uno que ya sirva, por valor o por clase, y nombra los que revisaste.

**Color**
1. **Primitivo:** si el tono no está en la paleta, añádelo en `primitive/color`, en OKLCH y con su `hex`.
2. **Semantic token:** en `light` **y** en `dark`, como referencia a un primitivo. Nunca un valor suelto. Si es translúcido, el paso de opacidad va en `$extensions.alpha`.
3. **Contraste:** si es `foreground` o `effect.focus`, regístralo en `src/tokens/contrast-pairs.ts` con su fondo, o como exento con motivo. Un test falla si falta.
4. **Uso:** una línea en su `$description`: cuándo se usa. La documentación y el servidor MCP la leen de ahí. Un test falla si falta.

**Medida** (espaciado, radio, ancho): usa un paso `{scale.N}`; una opacidad, un paso `{alpha.N}`. Si el paso no existe, añádelo en `primitive/` y justifica por qué.

**Sombra:** reutiliza un nivel si el componente se parece a otro. Un nivel nuevo solo entra si queda claramente entre dos existentes o por encima de `lg`. Sus medidas son pasos de la escala y no lleva nombre de componente. Su color es un `effect.shadow-*`, que cambia por tema y lleva la transparencia dentro; por eso no tiene clase propia.

**Capa:** un nivel nuevo solo entra si algo tiene que quedar entre dos que ya existen. Lleva un número intermedio y no se renumeran los demás.

**Texto:** escribe su uso en la `$description` del estilo. Un test falla si falta. El interletrado va dentro del estilo; el grupo `tracking` es solo para un peso que necesita otro. Su primitivo, `letter-spacing`, no tiene variable: se escribe el valor.

Después de cualquier cambio: `npm run build:tokens`, `npm run build:mcp` y `npm test`.
