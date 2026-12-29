# Glosario

Los términos que usamos al hablar del sistema, en inglés como en el código, con su definición en español. Es para quien lo
mantiene, personas y agentes de IA: usa estas palabras, con este sentido, en el código, la documentación y las propuestas.

Las palabras que ve el usuario en la aplicación son otra cosa: están en [Terminology](../src/stories/guides/Terminology.mdx).

## Atomic design

La forma de construir el sistema por piezas: con los tokens se hacen los `atoms`, con ellos las `molecules`, después los `organisms` y al
final los `templates`. Ver [Atomic design](componentes.md#atomic-design).

## Token

Una decisión de diseño guardada como variable: un color, un tamaño, una sombra. Ver [Tokens](tokens.md).

## Primitive

Token de la capa base: la paleta, la escala de medidas y la opacidad. No se usa directo en un componente. Ver
[Las tres capas](tokens.md#las-tres-capas).

## Semantic token

Token con un rol, como `background-surface`. Los de color tienen un valor para cada modo. Es el que usan los componentes.

## Foreground

Los tokens de color de texto e iconos. Comparten token porque los iconos usan `currentColor`.

## Background

Los tokens de color de fondo.

## Border

Los tokens de color de borde, y también los grosores de borde.

## Chart

Los tokens de color para gráficos. Solo se usan ahí.

## Effect

Tokens de color que no son un fondo ni un texto: el anillo de foco y el color de las sombras.

## Surface

La capa de contenido de la página (`background-surface`).

## Raised

El fondo de los elementos elevados sobre la página: menús, popovers, modales y toasts. Va con una sombra.

## On-color

Tokens de texto y borde para ir sobre fondos de color sólidos o saturados.

## Scale

La lista de medidas primitivas de la que salen el espaciado, los radios, las sombras y los anchos.

## Spacing

El espacio entre los elementos y dentro de ellos. Ver [Spacing](../src/stories/foundations/Spacing.mdx).

## Sizing

El ancho y el alto de los elementos. Ver [Sizing](../src/stories/foundations/Sizing.mdx).

## Container

El elemento que envuelve un contenido y limita su ancho. Con `@container`, lo de dentro cambia según ese ancho. Ver
[Sizing](../src/stories/foundations/Sizing.mdx).

## Breakpoint

El ancho de pantalla desde el que cambia el diseño. Ver [Breakpoints](../src/stories/foundations/Breakpoints.mdx).

## Tracking

El espacio entre letras, o interletrado. Va incluido en cada estilo de texto. Ver
[Typography](../src/stories/foundations/Typography.mdx).

## Overlay

Capa flotante sobre la página: menú, popover, sheet, toast o modal. También es el velo (`background-overlay`) que va detrás de
modales y drawers.

## Layer

El nivel que decide qué elemento flotante queda encima de otro. Se aplica con `z-*`. Ver
[Layers](../src/stories/foundations/Layers.mdx).

## Elevation

El concepto de que un elemento está por encima de otro. Se expresa con `raised` y una sombra.

## Shadow

La sombra de un elemento elevado. Ver [Shadows](../src/stories/foundations/Shadows.mdx).

## Opacity

La transparencia de un elemento entero. La de un color va dentro de su token. Ver
[Opacity](../src/stories/foundations/Opacity.mdx).

## Contrast

La diferencia de luminosidad entre un texto o un borde y su fondo. Los mínimos son los de WCAG 2.2 AA. Ver
[Accessibility](../src/stories/foundations/Accessibility.mdx).

## Focus ring

El anillo que marca el elemento con foco de teclado. Ver [Accessibility](../src/stories/foundations/Accessibility.mdx).

## UI Shell

El marco de la aplicación: cabecera, barra lateral y área principal.

## Utility

Una clase de Tailwind que aplica un solo estilo, como `text-default`.

## Copy

Los textos de la interfaz que se repiten, como «Guardar». Se importan por su nombre de `humanist/copy`; no son tokens. Ver
[Copy](../src/stories/foundations/Copy.mdx).

## MCP

Model Context Protocol: el estándar con el que un agente de IA consulta fuentes externas. Humanist trae un servidor MCP con
los tokens, los componentes y la documentación. Ver [AI agents](../src/stories/AIAgents.mdx).

## Voice

La voz del producto: el estilo con el que habla en cualquier pantalla. No cambia. Ver
[UX writing](../src/stories/guides/UXWriting.mdx).

## Tone

Cómo cambia la voz según el tipo de mensaje: estado vacío, toast, error o confirmación. Ver
[UX writing](../src/stories/guides/UXWriting.mdx).
