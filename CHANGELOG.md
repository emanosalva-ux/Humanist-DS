# Changelog

Los cambios relevantes de Humanist, de lo más reciente a lo más antiguo. Cada versión enlaza a sus notas en GitHub Releases; el detalle completo está en el historial de git.

## Sin publicar

- **Skill `humanist`:** el agente cumple lo que cada componente deja en manos de la app, como mover el foco, usa los términos del sistema y ya no
  copia los textos de los ejemplos.
- **Ejemplos de los componentes:** el código de «Show code» importa de `humanist/components`. Antes decía `humanist`, que no funciona al
  copiarlo en una app.
- **Hotkeys:** los atajos `Shift+A` y `Shift+E` quedan aprobados. Ir al registro de seguridad ya no tiene atajo.
- **Copy:** los textos que más se repiten, como «Guardar» o «Este campo es obligatorio», se importan de `humanist/copy`. La lista y cómo
  usarlos están en la página nueva Foundations/Copy, que sustituye a Guides/Recurring copy. Los demás textos se escriben con
  las reglas de Guides/UX writing.
- **Foundations:** las páginas se agrupan en las carpetas Scale, Border y Effects. Las clases no cambian.
- **Páginas de los componentes:** siguen el mismo orden, con medidas, móvil, casos extremos, movimiento y
  accesibilidad.
- **Tablas de la documentación:** las filas son más altas y se leen mejor.
- **Motion:** los cambios de color por hover son una transición corta también en los campos de formulario, como en los botones.
- **Foco:** en los componentes con borde, el anillo lo tapa y ya no se ven dos líneas juntas.
- **Campos de formulario:** cuatro componentes nuevos con etiqueta, información, hover, error y deshabilitado: `InputField`, para un dato corto, con unidad
  opcional; `TextArea`, con contador debajo, botón de dictar y alto que se estira desde la esquina; `InputFieldOptions`, con un desplegable para la unidad o el tipo, e `InputOtp`, para
  códigos de verificación. El borde no llega al contraste mínimo de WCAG, ni en light ni en dark, por decisión de diseño.
- **Components:** las páginas se agrupan según para qué sirven, en el menú y en Catalog: Actions and navigation, Form fields,
  Layout and structure, Status and feedback, y Text and icons.
  Cambian los enlaces a sus páginas; los nombres y cómo se importan, no.
- **Badge:** componente nuevo para el estado, la categoría o un dato corto de un registro, con siete colores, una versión sin color y dos
  tamaños.
- **BadgeFilter:** componente nuevo para un filtro o un orden aplicado, cada uno con su icono y una × para quitarlo.
- **Tooltip:** componente nuevo para explicar un elemento. Se abre con el mouse, el teclado o al tocarlo.
- **IconButton:** muestra su nombre en un tooltip, con el mouse o el teclado.
- **Text, Heading, TextMono y Badge:** el texto cortado se ve entero en un tooltip, también con teclado y en pantallas táctiles. Sustituye al
  `title` del navegador, y el texto cortado recibe el foco.
- **Campos de formulario:** con `readOnly` se ven deshabilitados y no se pueden enfocar, pero el dato se envía con el formulario.
- **Campos de formulario:** `info` explica el campo, en un tooltip desde un icono junto a la etiqueta, y `showInfo` lo muestra u oculta. `helper` es solo el mensaje de error.
- **Copy:** texto nuevo, `copy.action.remove` («Quitar»).
- **Radius y Typography:** los badges usan `rounded-lg` y `font-semibold`.
- **Button:** su página dice cuándo usar `secondary` (los filtros) y `quaternary` (acciones poco importantes o que no deben distraer).
- **Button e IconButton:** si la acción tarda, se muestra un estado de carga en la pantalla, mejor que deshabilitar el botón.
- **Descripciones:** las de Tooltip, ContextualMenu, Icon y Text dicen mejor para qué sirven. Badge, Link, InputField y Tooltip tienen reglas de uso nuevas.
- **Radius:** cómo elegir el radio de un contenedor según su padding y lo que lleva dentro, y para qué sirve `rounded-xl`.
- **Divider:** componente nuevo para separar grupos de contenido con una línea, horizontal o vertical, con tres grosores.
- **ContextualMenu:** componente nuevo para las acciones secundarias de una fila o una tarjeta, con submenús, atajos, enlaces y una
  opción de peligro. El paquete pide ahora también `react-dom` 19, que las apps web de React ya tienen.
- **Accessibility:** qué debe hacer una pantalla con un formulario.
- **Colors:** `border-strong` y `border-default-hover` contrastan más con el fondo, en light y en dark.
- **Icon:** componente nuevo para los iconos sueltos, con tres tamaños y los colores de `Text`. Su página sustituye a Foundations/Iconography.
- **Iconos:** se usan solo si hay uno exacto para la acción. Si no, va el texto solo. También lo sabe la skill `humanist`.
- **Foundations y Guides:** lo que es propio de un componente está solo en su página. Los ejemplos son más sencillos.
- **`shadow-sm`:** es más suave, en light y en dark.
- **Shadows:** explica para qué sirve cada sombra, también en el servidor MCP.
- **Introducciones:** Foundations, Components, Patterns y Guides empiezan con una página que explica qué es cada cosa y las reglas para usarla, también para agentes de IA. Las tarjetas de Welcome llevan a ellas, con un icono y un color por sección que se repite sobre el título de cada página.
- **Accessibility:** la página es más corta. Lo del skeleton, los atajos y la prop `as` de `Text` está ahora en sus páginas. Las reglas se ven con ejemplos de lo que cumple y lo que no, con su explicación en texto para los agentes.
- **TextMono:** reparte mejor las líneas (`text-pretty`), como `Text`.

## [0.5.3](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.5.3) · 25 de diciembre de 2026

Mejoras de la skill `humanist` al diseñar en Paper. No cambian los estilos ni los componentes.

- **Menos llamadas:** lee todo junto, dibuja por secciones y hace una sola captura al terminar.
- **Más cuidado con el archivo:** relee el diseño antes de cambiarlo y avisa si un token no coincide con el de Humanist.

## [0.5.2](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.5.2) · 25 de diciembre de 2026

Mejoras para los agentes de IA. No cambian los estilos ni los componentes.

- **Skill `humanist`:** lo de Paper va en un archivo aparte, que solo se lee si se usa Paper. Explica también cómo pasar un diseño a código: cada token, a su clase, y cada capa, a su componente.
- **Servidor MCP:** la búsqueda encuentra un token por su nombre, como `--background-surface`.

## [0.5.1](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.5.1) · 25 de diciembre de 2026

Mejoras para los agentes de IA. No cambian los estilos ni los componentes.

- **Servidor MCP:** la búsqueda de tokens entiende frases como «fondo de una card», y la revisión de clases avisa si falta Tailwind en la app.
- **Skill `humanist`:** en Paper, los textos llevan su interletrado y los tokens se crean con su nombre.
- **Getting started:** explica cómo activar Tailwind en Vite.

## [0.5.0](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.5.0) · 25 de diciembre de 2026

El sistema pasa a llamarse Humanist, y todas las páginas de Foundations quedan revisadas.

- **Hay que cambiar la app:** el nombre del paquete, las importaciones y algunas clases. La lista completa está en las [notas de la versión](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.5.0).
- **Modo:** la app sigue la preferencia del sistema, light o dark.
- **Nuevo:** el componente Link, las clases de capas (`z-*`) y `npx humanist-check`, que busca las clases que no son de Humanist.
- **Documentación:** Accessibility ampliada, y páginas nuevas de Layers y Patterns.

## [0.4.0](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.4.0) · 24 de diciembre de 2026

Primera entrega de las secciones de introducción y de Foundations. Están parcialmente listas: ya se pueden usar, pero aún pueden cambiar.

- **Cambian clases, breakpoints y anchos:** hay que revisarlos en la app. La lista completa está en las [notas de la versión](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.4.0).
- **Foundations:** colores con más diferencia entre ellos, y páginas nuevas de Breakpoints y Charts color.
- **Componentes:** ya se instalan con el paquete Button, IconButton, Heading, Text y TextMono. Necesitan React 19.
- **Agentes de IA:** el servidor MCP incluye los componentes, y hay una skill para diseñar solo con lo que existe.

## [0.3.1](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.3.1) · 23 de diciembre de 2026

Documentación más breve y ordenada. Las clases no cambian y no hay que tocar nada en la app.

- **Sizing:** sustituye a Widths y reúne los tamaños fijos y los anchos con nombre. Spacing explica solo el espaciado.
- **Welcome y Catalog:** más cortas, y el buscador de Catalog funciona mejor con lectores de pantalla.
- **Tokens en JSON:** el repositorio incluye los tokens en ese formato, con una paleta nueva. Aún no generan las clases.

## [0.3.0](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.3.0) · 22 de diciembre de 2026

Nombres de color más simples, seis estilos de texto y los primeros componentes: Text, TextMono y Heading, aún fuera del paquete.

- **Cambian las clases de color y de texto:** hay que actualizarlas en la app. La lista completa está en las [notas de la versión](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.3.0).
- **Texto:** los tamaños siguen una sola escala y no cambian en móvil.
- **Documentación:** página nueva Charts; Colors y Typography, más cortas; Layout pasa a llamarse Widths.

## [0.2.0](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.2.0) · 22 de diciembre de 2026

Reorganiza la documentación y añade UX writing, Terminology y Recurring copy.

- **Nuevo:** `text-h3`, la fuente mono (`font-mono`) y un servidor para que los agentes de IA consulten el sistema.
- **Cambia una clase:** `rounded-xs` pasa de 4 a 6 px. Para conservar los 4 px, usa `rounded-2xs`.

## [0.1.1](https://github.com/emanosalva-ux/Humanist-DS/releases/tag/v0.1.1) · 19 de diciembre de 2026

Solo documentación: los tokens y las clases no cambian. Aclara que el código es la única fuente de verdad y cómo se nombran los componentes. Reemplaza a la 0.1.0, que se retira.

## 0.1.0 · 19 de diciembre de 2026

Primera versión instalable, desde GitHub y con la fuente incluida.

- **Tokens:** escala de medidas y opacidad, 17 pasos de espaciado, layout, sombras y colores de carga, con los nombres de Tailwind.
- **Documentación:** se reorganiza por secciones y suma la guía Skeleton loading.

## 18 de diciembre de 2026

Primeros tokens en `theme.css` (Tailwind v4) y documentación en Storybook, con pruebas automáticas de contraste.
